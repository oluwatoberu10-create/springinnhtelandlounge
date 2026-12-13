import { useEffect, useRef, useState } from "react";
import { HOTEL, ROOMS } from "../data";
import { gsap, prefersReducedMotion } from "../lib/motion";
import { MAX_NIGHTS, MAX_ROOMS, ROOM_TYPES, naira, nightsBetween, type RoomTypeId } from "../pricing";

type Form = {
  checkIn: string;
  checkOut: string;
  room: RoomTypeId;
  rooms: string;
  guests: string;
  name: string;
  phone: string;
  email: string;
  notes: string;
  website: string; // honeypot, hidden from people
};
type Errors = Partial<Record<keyof Form, string>>;
type Confirmed = {
  ref: string;
  roomName: string;
  rooms: number;
  checkIn: string;
  checkOut: string;
  nights: number;
  guests: number;
  rate: number;
  total: number;
  name: string;
};

const iso = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const todayIso = () => iso(new Date());
const addDays = (s: string, n: number) => {
  const d = new Date(s + "T12:00:00");
  d.setDate(d.getDate() + n);
  return iso(d);
};
const nice = (s: string) => new Date(s + "T12:00:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });

function validate(f: Form, today: string): Errors {
  const e: Errors = {};
  if (!f.checkIn) e.checkIn = "Choose your arrival date.";
  else if (f.checkIn < today) e.checkIn = "Arrival can’t be in the past.";
  if (!f.checkOut) e.checkOut = "Choose your departure date.";
  else if (f.checkIn && f.checkOut <= f.checkIn) e.checkOut = "Departure must be after arrival.";
  else if (f.checkIn && nightsBetween(f.checkIn, f.checkOut) > MAX_NIGHTS) e.checkOut = `For stays over ${MAX_NIGHTS} nights, please call us.`;
  if (f.name.trim().length < 2) e.name = "Please tell us your name.";
  const digits = f.phone.replace(/\D/g, "");
  if (!/^\+?[\d\s()-]+$/.test(f.phone.trim()) || digits.length < 10 || digits.length > 15) e.phone = "Enter a phone number we can reach you on.";
  if (f.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) e.email = "That email doesn’t look right.";
  if (f.notes.length > 600) e.notes = "Please keep requests under 600 characters.";
  return e;
}

export function Booking({ roomPreset }: { roomPreset: { id: RoomTypeId; n: number } | null }) {
  const [today] = useState(todayIso);
  const [f, setF] = useState<Form>({ checkIn: "", checkOut: "", room: "standard", rooms: "1", guests: "2", name: "", phone: "", email: "", notes: "", website: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof Form, boolean>>>({});
  const [sending, setSending] = useState(false);
  const [serverError, setServerError] = useState("");
  const [done, setDone] = useState<Confirmed | null>(null);
  const panel = useRef<HTMLDivElement>(null);

  // A room's "Book" button preselects it (state adjusted during render when the request changes).
  const [presetSeen, setPresetSeen] = useState(0);
  if (roomPreset && roomPreset.n !== presetSeen) {
    setPresetSeen(roomPreset.n);
    setF((p) => ({ ...p, room: roomPreset.id }));
  }

  useEffect(() => {
    if (!panel.current || prefersReducedMotion()) return;
    gsap.fromTo(panel.current, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.9, ease: "power3.out" });
  }, [done]);

  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const next = { ...f, [k]: e.target.value } as Form;
    if (k === "checkIn" && next.checkIn && (!next.checkOut || next.checkOut <= next.checkIn)) next.checkOut = addDays(next.checkIn, 1);
    setF(next);
    if (touched[k] || Object.keys(errors).length) setErrors(validate(next, today));
  };
  const blur = (k: keyof Form) => () => {
    setTouched((t) => ({ ...t, [k]: true }));
    setErrors(validate(f, today));
  };

  const datesOk = f.checkIn && f.checkOut && f.checkOut > f.checkIn;
  const nights = datesOk ? nightsBetween(f.checkIn, f.checkOut) : 0;
  const rate = ROOM_TYPES[f.room].rate;
  const rooms = Number(f.rooms);
  const total = nights * rate * rooms;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError("");
    const errs = validate(f, today);
    setErrors(errs);
    setTouched({ checkIn: true, checkOut: true, name: true, phone: true, email: true, notes: true });
    const first = Object.keys(errs)[0];
    if (first) {
      document.getElementById(`bk-${first}`)?.focus();
      return;
    }
    setSending(true);
    try {
      const r = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...f, rooms: Number(f.rooms), guests: Number(f.guests) }),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) {
        if (data.fields) {
          setErrors(data.fields);
          setTouched({ checkIn: true, checkOut: true, name: true, phone: true, email: true, notes: true, room: true, rooms: true, guests: true });
        }
        setServerError(data.error || "We couldn’t complete your booking. Please try again or call the front desk.");
        return;
      }
      setDone(data.booking);
      document.getElementById("book")?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
    } catch {
      setServerError("We couldn’t reach the booking service. Check your connection, or call the front desk to book.");
    } finally {
      setSending(false);
    }
  };

  const reset = () => {
    setDone(null);
    setF((p) => ({ ...p, checkIn: "", checkOut: "", notes: "" }));
    setTouched({});
    setErrors({});
  };

  const field = (k: keyof Form, label: string, input: React.ReactNode, extra = "") => (
    <div className={`field ${extra}`} data-invalid={!!(touched[k] && errors[k])}>
      <label htmlFor={`bk-${k}`}>{label}</label>
      {input}
      {touched[k] && errors[k] && (
        <p className="error" id={`bk-${k}-err`} role="alert">
          {errors[k]}
        </p>
      )}
    </div>
  );
  const aria = (k: keyof Form) => ({
    id: `bk-${k}`,
    name: k,
    "aria-invalid": !!(touched[k] && errors[k]),
    "aria-describedby": touched[k] && errors[k] ? `bk-${k}-err` : undefined,
    onBlur: blur(k),
  });

  return (
    <section id="book" className="relative overflow-hidden bg-night py-28 md:py-40" aria-labelledby="book-title">
      <div className="absolute inset-0">
        <img src="/assets/hotel/rooms/black-gold-red-front.webp" alt="" loading="lazy" className="h-full w-full object-cover opacity-25" data-parallax="0.1" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(12,11,9,0.98)_0%,rgba(12,11,9,0.88)_50%,rgba(12,11,9,0.75)_100%)]" />
      </div>

      <div className="relative mx-auto grid max-w-[1500px] gap-16 px-6 lg:grid-cols-12 lg:px-12">
        <div className="lg:col-span-4">
          <p data-reveal className="eyebrow text-gold">
            Reservations
          </p>
          <h2 id="book-title" data-reveal className="display mt-7 text-[clamp(2.6rem,5.4vw,5rem)]">
            Book your <em className="text-gold-light">soft reset.</em>
          </h2>
          <p data-reveal className="mt-8 max-w-md text-[1.02rem] leading-[1.85] text-sand/75">
            Choose your room and dates, see your total, and book in a minute. The front desk will call you to confirm your stay.
          </p>
          <ul data-reveal className="mt-10 max-w-sm space-y-3 border-t border-ivory/10 pt-8 text-[0.92rem] text-sand/80">
            {(Object.keys(ROOM_TYPES) as RoomTypeId[]).map((id) => (
              <li key={id} className="flex items-baseline justify-between gap-6">
                <span>{ROOM_TYPES[id].name}</span>
                <span className="font-display text-xl text-gold-light">
                  {naira(ROOM_TYPES[id].rate)} <span className="font-sans text-[0.7rem] text-stone">/ night</span>
                </span>
              </li>
            ))}
          </ul>
          <a data-reveal href={`tel:${HOTEL.phoneIntl}`} className="group mt-12 flex items-center gap-5">
            <span className="flex h-12 w-12 items-center justify-center border border-gold/40 text-gold transition-colors duration-500 group-hover:bg-gold group-hover:text-night">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
                <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
              </svg>
            </span>
            <span>
              <span className="eyebrow block text-[0.58rem] text-stone">Prefer to talk? Call the front desk</span>
              <span className="font-display text-2xl text-ivory transition-colors group-hover:text-gold-light">{HOTEL.phoneDisplay}</span>
            </span>
          </a>
        </div>

        <div className="lg:col-span-8">
          <div ref={panel} className="bg-ivory p-7 text-ink shadow-[0_60px_120px_-40px_rgba(0,0,0,0.7)] sm:p-12">
            {done ? (
              <div role="status" aria-live="polite">
                <p className="eyebrow text-[0.6rem] text-gold-deep">Booking received</p>
                <h3 className="display mt-4 text-[clamp(2rem,4vw,3rem)]">Thank you, {done.name.split(" ")[0]}.</h3>
                <p className="mt-4 max-w-xl text-[0.98rem] leading-relaxed text-ink/70">
                  Your booking is saved and <strong className="font-medium text-ink">awaiting confirmation</strong>. The front desk will call you shortly to confirm
                  your stay. Keep your reference handy.
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-4 border-y border-ink/10 py-6">
                  <span className="eyebrow text-[0.6rem] text-mist">Your reference</span>
                  <span className="font-display text-4xl tracking-[0.06em] text-ink">{done.ref}</span>
                </div>
                <dl className="mt-6 grid gap-x-10 gap-y-4 text-[0.95rem] sm:grid-cols-2">
                  {[
                    ["Room", `${done.roomName}${done.rooms > 1 ? ` × ${done.rooms}` : ""}`],
                    ["Guests", String(done.guests)],
                    ["Check-in", nice(done.checkIn)],
                    ["Check-out", nice(done.checkOut)],
                    ["Rate", `${naira(done.rate)} × ${done.nights} night${done.nights === 1 ? "" : "s"}${done.rooms > 1 ? ` × ${done.rooms} rooms` : ""}`],
                    ["Total", naira(done.total)],
                  ].map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-4 border-b border-ink/10 pb-3">
                      <dt className="text-mist">{k}</dt>
                      <dd className={k === "Total" ? "font-display text-2xl text-ink" : "text-right text-ink"}>{v}</dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-10 flex flex-wrap gap-3">
                  <a href={`tel:${HOTEL.phoneIntl}`} className="btn btn-dark">
                    Call the front desk <span className="arrow" />
                  </a>
                  <button type="button" onClick={reset} className="btn border border-ink/25 text-ink before:bg-ink hover:text-ivory">
                    Make another booking
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={submit} noValidate>
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="display text-[2rem]">Book a room</h3>
                  <p className="eyebrow text-[0.55rem] text-mist">Rates per room, per night</p>
                </div>

                <fieldset className="mt-8">
                  <legend className="mb-3 text-[0.625rem] font-medium uppercase tracking-[0.26em] text-mist">Room type</legend>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {ROOMS.map((r) => {
                      const on = f.room === r.id;
                      return (
                        <label
                          key={r.id}
                          className={`group relative flex cursor-pointer items-center gap-4 border p-3 transition-colors duration-500 ${on ? "border-gold-deep bg-gold/10" : "border-ink/15 hover:border-ink/35"}`}
                        >
                          <input type="radio" name="room" value={r.id} checked={on} onChange={set("room")} className="sr-only" />
                          <img src={r.images[0].src} alt="" className="h-16 w-14 shrink-0 object-cover" loading="lazy" />
                          <span className="flex-1">
                            <span className="block font-display text-[1.3rem] leading-tight">{ROOM_TYPES[r.id].name}</span>
                            <span className="text-[0.85rem] text-ink/65">{naira(ROOM_TYPES[r.id].rate)} / night</span>
                          </span>
                          <span className={`mr-1 flex h-5 w-5 items-center justify-center rounded-full border ${on ? "border-gold-deep" : "border-ink/30"}`} aria-hidden="true">
                            {on && <span className="h-2.5 w-2.5 rounded-full bg-gold-deep" />}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                <div className="mt-9 grid gap-x-8 gap-y-8 sm:grid-cols-2">
                  {field("checkIn", "Check-in", <input type="date" min={today} value={f.checkIn} onChange={set("checkIn")} {...aria("checkIn")} required />)}
                  {field(
                    "checkOut",
                    "Check-out",
                    <input type="date" min={f.checkIn ? addDays(f.checkIn, 1) : addDays(today, 1)} value={f.checkOut} onChange={set("checkOut")} {...aria("checkOut")} required />,
                  )}
                  {field(
                    "rooms",
                    "Rooms",
                    <select value={f.rooms} onChange={set("rooms")} {...aria("rooms")}>
                      {Array.from({ length: MAX_ROOMS }, (_, i) => String(i + 1)).map((n) => (
                        <option key={n} value={n}>
                          {n} {n === "1" ? "room" : "rooms"}
                        </option>
                      ))}
                    </select>,
                  )}
                  {field(
                    "guests",
                    "Guests",
                    <select value={f.guests} onChange={set("guests")} {...aria("guests")}>
                      {Array.from({ length: 10 }, (_, i) => String(i + 1)).map((g) => (
                        <option key={g} value={g}>
                          {g} {g === "1" ? "guest" : "guests"}
                        </option>
                      ))}
                    </select>,
                  )}
                  {field("name", "Full name", <input type="text" autoComplete="name" placeholder="Your name" value={f.name} onChange={set("name")} {...aria("name")} required />)}
                  {field(
                    "phone",
                    "Phone",
                    <input type="tel" autoComplete="tel" inputMode="tel" placeholder="0800 000 0000" value={f.phone} onChange={set("phone")} {...aria("phone")} required />,
                  )}
                  {field(
                    "email",
                    "Email (optional)",
                    <input type="email" autoComplete="email" placeholder="you@example.com" value={f.email} onChange={set("email")} {...aria("email")} />,
                    "sm:col-span-2",
                  )}
                  {field(
                    "notes",
                    "Special requests (optional)",
                    <textarea rows={3} placeholder="Late arrival, dietary needs, a celebration…" value={f.notes} onChange={set("notes")} {...aria("notes")} />,
                    "sm:col-span-2 has-textarea",
                  )}
                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="bk-website">Leave this empty</label>
                    <input id="bk-website" name="website" tabIndex={-1} autoComplete="off" value={f.website} onChange={set("website")} />
                  </div>
                </div>

                {/* Live price summary */}
                <div className="mt-10 border-t border-ink/10 pt-6" aria-live="polite">
                  {nights > 0 ? (
                    <div className="flex flex-wrap items-end justify-between gap-4">
                      <p className="text-[0.9rem] text-ink/70">
                        {ROOM_TYPES[f.room].name} · {naira(rate)} × {nights} night{nights === 1 ? "" : "s"}
                        {rooms > 1 ? ` × ${rooms} rooms` : ""}
                      </p>
                      <p className="flex items-baseline gap-3">
                        <span className="eyebrow text-[0.58rem] text-mist">Total</span>
                        <span className="font-display text-[2.4rem] leading-none text-ink">{naira(total)}</span>
                      </p>
                    </div>
                  ) : (
                    <p className="text-[0.9rem] text-mist">Choose your dates to see your total.</p>
                  )}
                </div>

                {serverError && (
                  <p className="mt-6 border-l-2 border-[#a3392f] bg-[#a3392f]/5 p-4 text-[0.9rem] text-[#7d2a22]" role="alert">
                    {serverError}{" "}
                    <a href={`tel:${HOTEL.phoneIntl}`} className="underline">
                      Call {HOTEL.phoneDisplay}
                    </a>
                  </p>
                )}

                <div className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                  <p className="max-w-xs text-[0.8rem] leading-relaxed text-mist">
                    The front desk will call you to confirm your booking. You’ll get a booking reference right away.
                  </p>
                  <button type="submit" disabled={sending} className="btn btn-dark shrink-0 disabled:opacity-60">
                    {sending ? "Booking…" : nights > 0 ? `Book now · ${naira(total)}` : "Book now"} <span className="arrow" />
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
