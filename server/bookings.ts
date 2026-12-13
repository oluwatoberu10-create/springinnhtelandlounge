// Booking storage and validation, used by the Vercel functions in /api and by the local dev server.
// Bookings are stored in Postgres (Neon) when DATABASE_URL is set; without it (local dev only) they live in memory.
import { neon } from "@neondatabase/serverless";
import { MAX_NIGHTS, MAX_ROOMS, ROOM_TYPES, isIsoDate, isRoomType, quote, type RoomTypeId } from "../src/pricing.js";

export type BookingStatus = "pending" | "confirmed" | "cancelled";

export type Booking = {
  ref: string;
  createdAt: string;
  status: BookingStatus;
  room: RoomTypeId;
  roomName: string;
  rooms: number;
  checkIn: string;
  checkOut: string;
  nights: number;
  guests: number;
  rate: number;
  total: number;
  name: string;
  phone: string;
  email: string;
  notes: string;
};

export class HttpError extends Error {
  status: number;
  fields?: Record<string, string>;
  constructor(status: number, message: string, fields?: Record<string, string>) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

// ---------- validation ----------

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Today's date in Port Harcourt (WAT, UTC+1). */
export const todayInLagos = () => new Date(Date.now() + 3600000).toISOString().slice(0, 10);

export function parseBookingInput(body: unknown) {
  const b = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
  const errors: Record<string, string> = {};

  if (str(b.website, 200)) throw new HttpError(400, "Rejected."); // honeypot

  const room = b.room;
  if (!isRoomType(room)) errors.room = "Choose a room type.";
  const checkIn = b.checkIn;
  const checkOut = b.checkOut;
  const today = todayInLagos();
  if (!isIsoDate(checkIn)) errors.checkIn = "Choose your arrival date.";
  else if (checkIn < today) errors.checkIn = "Arrival can’t be in the past.";
  if (!isIsoDate(checkOut)) errors.checkOut = "Choose your departure date.";
  else if (isIsoDate(checkIn) && checkOut <= checkIn) errors.checkOut = "Departure must be after arrival.";

  const rooms = Number(b.rooms ?? 1);
  if (!Number.isInteger(rooms) || rooms < 1 || rooms > MAX_ROOMS) errors.rooms = `Book between 1 and ${MAX_ROOMS} rooms.`;
  const guests = Number(b.guests ?? 1);
  if (!Number.isInteger(guests) || guests < 1 || guests > 20) errors.guests = "Enter the number of guests.";

  const name = str(b.name, 120);
  if (name.length < 2) errors.name = "Please tell us your name.";
  const phone = str(b.phone, 40);
  const digits = phone.replace(/\D/g, "");
  if (!/^\+?[\d\s()-]+$/.test(phone) || digits.length < 10 || digits.length > 15) errors.phone = "Enter a phone number we can reach you on.";
  const email = str(b.email, 160);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.email = "That email doesn’t look right.";
  const notes = str(b.notes, 600);

  if (!errors.checkIn && !errors.checkOut && isIsoDate(checkIn) && isIsoDate(checkOut)) {
    const q = quote("standard", checkIn, checkOut);
    if (q.nights > MAX_NIGHTS) errors.checkOut = `For stays longer than ${MAX_NIGHTS} nights, please call us.`;
  }

  if (Object.keys(errors).length) throw new HttpError(422, "Please check the highlighted fields.", errors);

  const r = room as RoomTypeId;
  const q = quote(r, checkIn as string, checkOut as string, rooms);
  return { room: r, roomName: ROOM_TYPES[r].name, checkIn: checkIn as string, checkOut: checkOut as string, guests, name, phone, email, notes, ...q };
}

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export function newRef() {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return "SI-" + Array.from(bytes, (x) => ALPHABET[x % ALPHABET.length]).join("");
}

// ---------- storage ----------

type Row = Record<string, unknown>;
const toBooking = (r: Row): Booking => ({
  ref: String(r.ref),
  createdAt: new Date(r.created_at as string).toISOString(),
  status: r.status as BookingStatus,
  room: r.room as RoomTypeId,
  roomName: ROOM_TYPES[r.room as RoomTypeId]?.name ?? String(r.room),
  rooms: Number(r.rooms),
  checkIn: typeof r.check_in === "string" ? r.check_in.slice(0, 10) : new Date(r.check_in as string).toISOString().slice(0, 10),
  checkOut: typeof r.check_out === "string" ? r.check_out.slice(0, 10) : new Date(r.check_out as string).toISOString().slice(0, 10),
  nights: Number(r.nights),
  guests: Number(r.guests),
  rate: Number(r.rate),
  total: Number(r.total),
  name: String(r.name),
  phone: String(r.phone),
  email: String(r.email ?? ""),
  notes: String(r.notes ?? ""),
});

const memory: Booking[] = [];
let ready: Promise<unknown> | null = null;

function db() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    if (process.env.VERCEL) throw new HttpError(503, "Online booking isn’t set up yet. Please call the hotel.");
    return null;
  }
  const sql = neon(url);
  ready ??= sql`CREATE TABLE IF NOT EXISTS bookings (
      id SERIAL PRIMARY KEY,
      ref TEXT UNIQUE NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      status TEXT NOT NULL DEFAULT 'pending',
      room TEXT NOT NULL,
      rooms INT NOT NULL,
      check_in DATE NOT NULL,
      check_out DATE NOT NULL,
      nights INT NOT NULL,
      guests INT NOT NULL,
      rate INT NOT NULL,
      total INT NOT NULL,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL DEFAULT '',
      notes TEXT NOT NULL DEFAULT ''
    )`;
  return { sql, ready };
}

export async function createBooking(input: ReturnType<typeof parseBookingInput>): Promise<Booking> {
  const ref = newRef();
  const d = db();
  if (!d) {
    const b: Booking = { ref, createdAt: new Date().toISOString(), status: "pending", ...input };
    memory.unshift(b);
    return b;
  }
  await d.ready;
  const rows = await d.sql`INSERT INTO bookings (ref, room, rooms, check_in, check_out, nights, guests, rate, total, name, phone, email, notes)
    VALUES (${ref}, ${input.room}, ${input.rooms}, ${input.checkIn}, ${input.checkOut}, ${input.nights}, ${input.guests}, ${input.rate}, ${input.total}, ${input.name}, ${input.phone}, ${input.email}, ${input.notes})
    RETURNING *`;
  return toBooking(rows[0]);
}

export async function listBookings(): Promise<Booking[]> {
  const d = db();
  if (!d) return memory;
  await d.ready;
  const rows = await d.sql`SELECT * FROM bookings ORDER BY created_at DESC LIMIT 500`;
  return rows.map(toBooking);
}

export async function setStatus(ref: string, status: BookingStatus): Promise<Booking> {
  const d = db();
  if (!d) {
    const b = memory.find((m) => m.ref === ref);
    if (!b) throw new HttpError(404, "Booking not found.");
    b.status = status;
    return b;
  }
  await d.ready;
  const rows = await d.sql`UPDATE bookings SET status = ${status} WHERE ref = ${ref} RETURNING *`;
  if (!rows.length) throw new HttpError(404, "Booking not found.");
  return toBooking(rows[0]);
}

// ---------- admin auth ----------

export function requireAdmin(req: Request) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) throw new HttpError(503, "The admin password isn’t set (ADMIN_PASSWORD).");
  const got = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  // constant-time-ish comparison
  let diff = got.length ^ expected.length;
  for (let i = 0; i < Math.max(got.length, expected.length); i++) diff |= (got.charCodeAt(i) || 0) ^ (expected.charCodeAt(i) || 0);
  if (diff !== 0) throw new HttpError(401, "Wrong password.");
}

export const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

export function handleError(e: unknown) {
  if (e instanceof HttpError) return json({ error: e.message, fields: e.fields }, e.status);
  console.error(e);
  return json({ error: "Something went wrong. Please call the hotel to book." }, 500);
}
