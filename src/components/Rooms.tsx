import { useState } from "react";
import { ROOMS, type Room } from "../data";
import { ROOM_TYPES, naira, type RoomTypeId } from "../pricing";
import { scrollToHash } from "../lib/motion";

function RoomPanel({ room, index, onEnquire }: { room: Room; index: number; onEnquire: (id: RoomTypeId) => void }) {
  const [shown, setShown] = useState(0);
  const flip = index % 2 === 1;
  const n = room.images.length;
  const step = (d: number) => setShown((s) => (s + d + n) % n);

  return (
    <article className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12" aria-labelledby={`room-${room.id}`}>
      <div className={`mx-auto w-full max-w-[560px] lg:col-span-5 ${flip ? "lg:order-2 lg:col-start-8" : "lg:col-start-1"}`}>
        <div data-clip className="frame group relative aspect-[4/5]">
          {room.images.map((im, i) => (
            <img
              key={im.src}
              src={im.src}
              alt={im.alt}
              loading="lazy"
              className={`!absolute inset-0 transition-[opacity,transform] !duration-[1400ms] ${i === shown ? "opacity-100" : "opacity-0"}`}
              aria-hidden={i !== shown}
            />
          ))}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-night/60 via-transparent to-transparent" />
          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between p-5 sm:p-7">
            <p className="eyebrow text-[0.6rem] text-ivory/85">
              <span className="text-gold-light">{String(shown + 1).padStart(2, "0")}</span> / {String(n).padStart(2, "0")}
            </p>
            <div className="flex gap-2">
              {[
                [-1, "Previous photo", "M15 5 8 12l7 7"],
                [1, "Next photo", "M9 5l7 7-7 7"],
              ].map(([d, label, path]) => (
                <button
                  key={label as string}
                  type="button"
                  onClick={() => step(d as number)}
                  aria-label={`${label as string} of the ${room.title} room`}
                  className="flex h-11 w-11 items-center justify-center border border-ivory/40 text-ivory backdrop-blur-sm transition-colors duration-500 hover:border-gold hover:bg-gold hover:text-night"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
                    <path d={path as string} />
                  </svg>
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-3 grid grid-cols-4 gap-3">
          {room.images.map((im, i) => (
            <button
              key={im.src}
              type="button"
              onClick={() => setShown(i)}
              className={`frame aspect-[4/3] transition-opacity duration-500 ${i === shown ? "opacity-100 ring-1 ring-gold" : "opacity-45 hover:opacity-80"}`}
              aria-label={`Show photo ${i + 1}: ${im.alt}`}
              aria-pressed={i === shown}
            >
              <img src={im.src} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      </div>

      <div className={`lg:col-span-6 ${flip ? "lg:order-1 lg:col-start-1" : "lg:col-start-7"}`} data-reveal="stagger">
        <p data-reveal-item className="eyebrow text-gold">
          0{index + 1} · {room.note}
        </p>
        <h3 id={`room-${room.id}`} data-reveal-item className="display mt-6 text-[clamp(2.8rem,5vw,4.6rem)] text-ivory">
          The <span className="italic text-gold-light">{room.title}</span> Room
        </h3>
        <p data-reveal-item className="mt-6 flex items-baseline gap-3">
          <span className="font-display text-[2.4rem] leading-none text-ivory">{naira(ROOM_TYPES[room.id].rate)}</span>
          <span className="eyebrow text-[0.6rem] text-stone">per night</span>
        </p>
        <p data-reveal-item className="mt-7 max-w-md text-[1.02rem] leading-[1.85] text-sand/75">
          {room.description}
        </p>
        <ul data-reveal-item className="mt-9 grid max-w-md grid-cols-1 gap-x-8 sm:grid-cols-2">
          {room.details.map((d) => (
            <li key={d} className="flex items-start gap-3 border-t border-ivory/10 py-3.5 text-[0.9rem] text-sand/85">
              <span className="mt-[0.6rem] h-px w-3 shrink-0 bg-gold" aria-hidden="true" />
              {d}
            </li>
          ))}
        </ul>
        <div data-reveal-item className="mt-10 flex flex-wrap items-center gap-6">
          <button type="button" onClick={() => onEnquire(room.id)} className="btn btn-gold">
            Book the {room.title} Room <span className="arrow" />
          </button>
        </div>
      </div>
    </article>
  );
}

export function Rooms({ onEnquire }: { onEnquire: (roomId: RoomTypeId) => void }) {
  const enquire = (id: RoomTypeId) => {
    onEnquire(id);
    scrollToHash("#book");
  };
  return (
    <section id="rooms" className="relative bg-night py-28 md:py-40" aria-labelledby="rooms-title">
      <div className="mx-auto max-w-[1500px] px-6 lg:px-12">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p data-reveal className="eyebrow text-gold">
              Rooms
            </p>
            <h2 id="rooms-title" data-reveal className="display mt-7 text-[clamp(2.6rem,6vw,5.6rem)]">
              Rooms made for a <em className="text-gold-light">soft reset.</em>
            </h2>
          </div>
          <p data-reveal className="self-end text-[1.02rem] leading-[1.85] text-sand/70 lg:col-span-4 lg:col-start-9">
            Soft beds, quiet rooms and warm lighting, in two room types at honest prices: Standard from {naira(ROOM_TYPES.standard.rate)} and
            Deluxe from {naira(ROOM_TYPES.deluxe.rate)} a night. Pick your dates and book online in a minute.
          </p>
        </div>
        <div className="hairline mt-16 md:mt-20" />
        <div className="mt-20 space-y-28 md:mt-28 md:space-y-40">
          {ROOMS.map((r, i) => (
            <RoomPanel key={r.id} room={r} index={i} onEnquire={enquire} />
          ))}
        </div>
      </div>
    </section>
  );
}
