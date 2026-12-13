import { useEffect, useRef, useState } from "react";
import { HOTEL, REVIEWS } from "../data";
import { gsap, prefersReducedMotion } from "../lib/motion";
import { Ornament } from "./Brand";

function Stars({ className = "" }: { className?: string }) {
  return (
    <span className={`flex gap-1 text-gold ${className}`} aria-hidden="true">
      {Array.from({ length: 5 }).map((_, i) => (
        <svg key={i} viewBox="0 0 20 20" className="h-3 w-3 fill-current">
          <path d="M10 1.5l2.6 5.6 6 .7-4.5 4.1 1.2 6-5.3-3-5.3 3 1.2-6L1.4 7.8l6-.7z" />
        </svg>
      ))}
    </span>
  );
}

/** Genuine guest reviews from Google, in their original words. */
export function Reviews() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const quote = useRef<HTMLDivElement>(null);
  const r = REVIEWS[i];

  useEffect(() => {
    if (paused || prefersReducedMotion()) return;
    const t = setTimeout(() => setI((n) => (n + 1) % REVIEWS.length), 7000);
    return () => clearTimeout(t);
  }, [i, paused]);

  useEffect(() => {
    if (!quote.current || prefersReducedMotion()) return;
    gsap.fromTo(quote.current, { opacity: 0, y: 18, filter: "blur(6px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 1.1, ease: "power3.out" });
  }, [i]);

  return (
    <section
      id="reviews"
      className="relative overflow-hidden bg-coal py-28 md:py-36"
      aria-labelledby="reviews-title"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <span className="display pointer-events-none absolute -left-4 -top-16 select-none text-[22rem] leading-none text-gold/[0.06]" aria-hidden="true">
        “
      </span>
      <div className="relative mx-auto max-w-[1100px] px-6 text-center lg:px-12">
        <div data-reveal className="flex flex-col items-center">
          <p className="eyebrow text-gold">Guest reviews</p>
          <h2 id="reviews-title" className="sr-only">
            What guests say
          </h2>
          <Ornament className="mt-6" />
        </div>

        <div className="mt-12 min-h-[15rem] sm:min-h-[13rem]" aria-live="polite">
          <div ref={quote} key={i}>
            <blockquote className="display text-[clamp(1.7rem,3.4vw,2.9rem)] italic leading-[1.25] text-ivory">“{r.text}”</blockquote>
            <div className="mt-9 flex flex-col items-center gap-3">
              <Stars />
              <p className="eyebrow text-[0.62rem] text-sand/80">
                {r.name} <span className="text-mist">· {r.when}</span>
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 flex items-center justify-center gap-3" role="group" aria-label="Choose a review">
          {REVIEWS.map((rv, n) => (
            <button
              key={rv.name}
              type="button"
              onClick={() => setI(n)}
              aria-label={`Review by ${rv.name}`}
              aria-pressed={n === i}
              className="group flex h-8 items-center"
            >
              <span className={`block h-px transition-all duration-700 ${n === i ? "w-12 bg-gold" : "w-5 bg-ivory/25 group-hover:bg-ivory/60"}`} />
            </button>
          ))}
        </div>

        <a
          data-reveal
          href={HOTEL.googleListing}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-14 inline-flex items-center gap-4 border-t border-ivory/10 pt-8 text-sand/70 transition-colors hover:text-ivory"
        >
          <span className="font-display text-4xl text-gold-light">{HOTEL.rating.score}</span>
          <span className="text-left">
            <Stars />
            <span className="mt-1.5 block text-[0.8rem]">
              {HOTEL.rating.count} reviews on Google · <span className="link-underline">Read them all</span>
            </span>
          </span>
        </a>
      </div>
    </section>
  );
}
