import { useCallback, useEffect, useMemo, useState } from "react";
import { img } from "./data";
import { naira } from "./pricing";

type Status = "pending" | "confirmed" | "cancelled";
type Booking = {
  ref: string;
  createdAt: string;
  status: Status;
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

const KEY = "springinn-admin";
const nice = (s: string) => new Date(s + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
const when = (s: string) => new Date(s).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const telHref = (p: string) => "tel:" + p.replace(/[^\d+]/g, "");

const BADGE: Record<Status, string> = {
  pending: "bg-gold/15 text-gold-deep border-gold-deep/40",
  confirmed: "bg-emerald-700/10 text-emerald-800 border-emerald-800/30",
  cancelled: "bg-ink/5 text-mist border-ink/15 line-through",
};

/** Front-desk view of online bookings, at /admin. Password = ADMIN_PASSWORD env var. */
export default function Admin() {
  const [password, setPassword] = useState(() => sessionStorage.getItem(KEY) || "");
  const [input, setInput] = useState("");
  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<Status | "all">("pending");
  const [busy, setBusy] = useState("");

  useEffect(() => {
    document.title = "Bookings · Spring Inn Hotel & Lounge";
    const m = document.createElement("meta");
    m.name = "robots";
    m.content = "noindex";
    document.head.appendChild(m);
  }, []);

  const load = useCallback(async (pw: string) => {
    if (!pw) return;
    setLoading(true);
    setError("");
    try {
      const r = await fetch("/api/admin/bookings", { headers: { Authorization: `Bearer ${pw}` } });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) {
        setError(data.error || "Couldn’t load bookings.");
        if (r.status === 401) {
          sessionStorage.removeItem(KEY);
          setPassword("");
        }
        return;
      }
      sessionStorage.setItem(KEY, pw);
      setPassword(pw);
      setBookings(data.bookings);
    } catch {
      setError("Couldn’t reach the server.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (password) void load(password);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const update = async (ref: string, status: Status) => {
    setBusy(ref);
    try {
      const r = await fetch("/api/admin/bookings", {
        method: "PATCH",
        headers: { Authorization: `Bearer ${password}`, "Content-Type": "application/json" },
        body: JSON.stringify({ ref, status }),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) return setError(data.error || "Update failed.");
      setBookings((bs) => bs?.map((b) => (b.ref === ref ? data.booking : b)) ?? null);
    } finally {
      setBusy("");
    }
  };

  const counts = useMemo(() => {
    const c = { all: 0, pending: 0, confirmed: 0, cancelled: 0 };
    bookings?.forEach((b) => {
      c.all++;
      c[b.status]++;
    });
    return c;
  }, [bookings]);
  const shown = (bookings ?? []).filter((b) => filter === "all" || b.status === filter);

  if (!bookings) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-night px-6">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void load(input);
          }}
          className="w-full max-w-sm bg-ivory p-10 text-ink"
        >
          <img src={img.crest} alt="" className="mx-auto h-16 w-16 rounded-full" />
          <h1 className="display mt-6 text-center text-3xl">Bookings</h1>
          <p className="mt-2 text-center text-[0.85rem] text-mist">Spring Inn Hotel &amp; Lounge · staff only</p>
          <div className="field mt-8">
            <label htmlFor="pw">Password</label>
            <input id="pw" type="password" autoComplete="current-password" value={input} onChange={(e) => setInput(e.target.value)} autoFocus />
          </div>
          {error && (
            <p className="mt-4 text-[0.85rem] text-[#a3392f]" role="alert">
              {error}
            </p>
          )}
          <button type="submit" disabled={loading || !input} className="btn btn-dark mt-8 w-full disabled:opacity-60">
            {loading ? "Checking…" : "Sign in"}
          </button>
        </form>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-sand text-ink">
      <header className="bg-night text-ivory">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-5">
          <div className="flex items-center gap-3">
            <img src={img.crest} alt="" className="h-10 w-10 rounded-full" />
            <div>
              <p className="font-display text-xl leading-none">Spring Inn</p>
              <p className="eyebrow mt-1 text-[0.5rem] text-gold">Online bookings</p>
            </div>
          </div>
          <div className="flex items-center gap-5 text-[0.8rem]">
            <button type="button" onClick={() => void load(password)} className="text-ivory/80 hover:text-gold-light">
              {loading ? "Refreshing…" : "Refresh"}
            </button>
            <button
              type="button"
              onClick={() => {
                sessionStorage.removeItem(KEY);
                setPassword("");
                setBookings(null);
              }}
              className="text-ivory/60 hover:text-ivory"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-6 py-10">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter bookings">
          {(["pending", "confirmed", "cancelled", "all"] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setFilter(s)}
              aria-pressed={filter === s}
              className={`eyebrow border px-4 py-2.5 text-[0.6rem] transition-colors ${filter === s ? "border-ink bg-ink text-ivory" : "border-ink/20 bg-ivory hover:border-ink/50"}`}
            >
              {s} · {counts[s]}
            </button>
          ))}
        </div>
        {error && (
          <p className="mt-4 text-[0.85rem] text-[#a3392f]" role="alert">
            {error}
          </p>
        )}

        {shown.length === 0 ? (
          <p className="mt-16 text-center text-mist">No {filter === "all" ? "" : filter} bookings yet.</p>
        ) : (
          <ul className="mt-8 space-y-4">
            {shown.map((b) => (
              <li key={b.ref} className="bg-ivory p-6 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-display text-2xl tracking-[0.04em]">{b.ref}</span>
                      <span className={`eyebrow border px-2.5 py-1 text-[0.55rem] ${BADGE[b.status]}`}>{b.status}</span>
                    </div>
                    <p className="mt-1 text-[0.8rem] text-mist">Booked {when(b.createdAt)}</p>
                  </div>
                  <p className="font-display text-3xl">{naira(b.total)}</p>
                </div>
                <div className="mt-5 grid gap-x-8 gap-y-3 text-[0.92rem] sm:grid-cols-2 lg:grid-cols-4">
                  <p>
                    <span className="block text-[0.7rem] uppercase tracking-[0.18em] text-mist">Guest</span>
                    {b.name}
                  </p>
                  <p>
                    <span className="block text-[0.7rem] uppercase tracking-[0.18em] text-mist">Contact</span>
                    <a href={telHref(b.phone)} className="underline decoration-ink/30 underline-offset-4 hover:decoration-ink">
                      {b.phone}
                    </a>
                    {b.email && (
                      <a href={`mailto:${b.email}`} className="block truncate text-ink/70 hover:text-ink">
                        {b.email}
                      </a>
                    )}
                  </p>
                  <p>
                    <span className="block text-[0.7rem] uppercase tracking-[0.18em] text-mist">Stay</span>
                    {nice(b.checkIn)} → {nice(b.checkOut)}
                    <span className="block text-ink/70">
                      {b.nights} night{b.nights === 1 ? "" : "s"} · {b.guests} guest{b.guests === 1 ? "" : "s"}
                    </span>
                  </p>
                  <p>
                    <span className="block text-[0.7rem] uppercase tracking-[0.18em] text-mist">Room</span>
                    {b.roomName}
                    {b.rooms > 1 ? ` × ${b.rooms}` : ""}
                    <span className="block text-ink/70">{naira(b.rate)} / night</span>
                  </p>
                </div>
                {b.notes && <p className="mt-4 border-l-2 border-gold/60 pl-3 text-[0.9rem] text-ink/75">{b.notes}</p>}
                <div className="mt-5 flex flex-wrap gap-2">
                  {b.status !== "confirmed" && (
                    <button type="button" disabled={busy === b.ref} onClick={() => void update(b.ref, "confirmed")} className="btn btn-dark !px-5 !py-3 disabled:opacity-60">
                      Confirm
                    </button>
                  )}
                  {b.status !== "cancelled" && (
                    <button
                      type="button"
                      disabled={busy === b.ref}
                      onClick={() => void update(b.ref, "cancelled")}
                      className="btn border border-ink/25 !px-5 !py-3 text-ink before:bg-ink hover:text-ivory disabled:opacity-60"
                    >
                      Cancel
                    </button>
                  )}
                  {b.status !== "pending" && (
                    <button type="button" disabled={busy === b.ref} onClick={() => void update(b.ref, "pending")} className="px-3 text-[0.8rem] text-mist underline-offset-4 hover:underline">
                      Mark pending
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
