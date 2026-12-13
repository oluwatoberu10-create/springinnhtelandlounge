// Room types and nightly rates, as given by the hotel (Dec 2026). Shared by the site and the booking API,
// so the price a guest sees is the price the server records.

export const ROOM_TYPES = {
  standard: { name: "Standard Room", rate: 25000 },
  deluxe: { name: "Deluxe Room", rate: 30000 },
} as const;

export type RoomTypeId = keyof typeof ROOM_TYPES;

export const isRoomType = (v: unknown): v is RoomTypeId => typeof v === "string" && v in ROOM_TYPES;

export const MAX_NIGHTS = 30;
export const MAX_ROOMS = 5;

export const naira = (n: number) => "₦" + n.toLocaleString("en-NG");

const DAY = 86400000;
const toUTC = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
};

export const isIsoDate = (s: unknown): s is string => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(toUTC(s));

export const nightsBetween = (checkIn: string, checkOut: string) => Math.round((toUTC(checkOut) - toUTC(checkIn)) / DAY);

export function quote(room: RoomTypeId, checkIn: string, checkOut: string, rooms = 1) {
  const nights = nightsBetween(checkIn, checkOut);
  const rate = ROOM_TYPES[room].rate;
  return { nights, rate, rooms, total: nights * rate * rooms };
}
