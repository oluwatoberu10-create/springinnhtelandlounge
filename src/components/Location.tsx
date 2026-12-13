import { useEffect, useRef, useState } from "react";
import { HOTEL, mapsDirections, mapsEmbed } from "../data";

export function Location() {
  const mapBox = useRef<HTMLDivElement>(null);
  const [showMap, setShowMap] = useState(false);

  // Only load the Google map when it's about to come into view.
  useEffect(() => {
    const el = mapBox.current;
    if (!el) return;
    const obs = new IntersectionObserver(([en]) => en.isIntersecting && (setShowMap(true), obs.disconnect()), { rootMargin: "400px" });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <section id="location" className="relative bg-ink py-28 md:py-40" aria-labelledby="loc-title">
      <div className="mx-auto max-w-[1500px] px-6 lg:px-12">
        <div className="grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p data-reveal className="eyebrow text-gold">
              Location &amp; contact
            </p>
            <h2 id="loc-title" data-reveal className="display mt-7 text-[clamp(2.6rem,5.4vw,5rem)]">
              Close to everything. <em className="text-gold-light">Away from the noise.</em>
            </h2>

            <div data-reveal="stagger" className="mt-14 space-y-10">
              <div data-reveal-item>
                <p className="eyebrow text-[0.6rem] text-stone">Address</p>
                <address className="mt-3 font-display text-[1.7rem] not-italic leading-snug text-ivory">
                  {HOTEL.addressLines.map((l) => (
                    <span key={l} className="block">
                      {l}
                    </span>
                  ))}
                </address>
                <p className="mt-3 text-[0.9rem] text-gold-light/80">{HOTEL.landmark}</p>
              </div>
              <div data-reveal-item className="grid gap-10 sm:grid-cols-2">
                <div>
                  <p className="eyebrow text-[0.6rem] text-stone">Phone</p>
                  <a href={`tel:${HOTEL.phoneIntl}`} className="link-underline mt-3 inline-block font-display text-[1.7rem] text-ivory hover:text-gold-light">
                    {HOTEL.phoneDisplay}
                  </a>
                </div>
                <div>
                  <p className="eyebrow text-[0.6rem] text-stone">Instagram</p>
                  <a href={HOTEL.instagram} target="_blank" rel="noopener noreferrer" className="link-underline mt-3 inline-block font-display text-[1.7rem] text-ivory hover:text-gold-light">
                    {HOTEL.instagramHandle}
                  </a>
                </div>
              </div>
              <div data-reveal-item className="flex flex-wrap gap-4 pt-2">
                <a href={mapsDirections} target="_blank" rel="noopener noreferrer" className="btn btn-gold">
                  Get directions <span className="arrow" />
                </a>
                <a href={`tel:${HOTEL.phoneIntl}`} className="btn btn-ghost">
                  Call now
                </a>
              </div>
              <p data-reveal-item className="max-w-sm text-[0.9rem] leading-relaxed text-stone">
                We’re in a secured estate in Rukpokwu, just off Airport Road, behind the NNPC Mega Filling Station. Call ahead and the front
                desk will guide you in.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div ref={mapBox} data-clip className="relative aspect-[4/5] overflow-hidden bg-coal sm:aspect-[4/3] lg:h-full lg:min-h-[560px] lg:aspect-auto">
              {showMap ? (
                <iframe
                  title="Map showing Spring Inn Hotel & Lounge, 12 Mike Amadi Street, Rukpokwu, Port Harcourt"
                  src={mapsEmbed}
                  className="absolute inset-0 h-full w-full border-0 [filter:grayscale(0.85)_sepia(0.2)_contrast(1.05)_brightness(0.92)]"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-stone">Loading map…</div>
              )}
              <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-gold/20" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
