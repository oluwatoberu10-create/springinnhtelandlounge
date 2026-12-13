import { useEffect, useRef } from "react";
import { HOTEL, img } from "../data";
import { gsap, prefersReducedMotion, scrollToHash } from "../lib/motion";
import { Ornament } from "./Brand";

const LINES = ["A quiet retreat", "in the heart of", "Port Harcourt."];

export function Hero({ ready }: { ready: boolean }) {
  const root = useRef<HTMLElement>(null);
  const film = useRef<HTMLVideoElement>(null);

  // Entrance, once the preloader lifts.
  useEffect(() => {
    if (!ready) return;
    const el = root.current!;
    if (prefersReducedMotion()) {
      gsap.set(el.querySelectorAll(".h-anim"), { opacity: 1, clearProps: "transform,clipPath" });
      return;
    }
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
      tl.fromTo(".h-bg", { scale: 1.18, opacity: 0 }, { scale: 1.04, opacity: 1, duration: 2.6, ease: "power2.out" })
        .fromTo(".h-film", { clipPath: "inset(100% 0% 0% 0%)", opacity: 1 }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.8, ease: "expo.inOut" }, 0.2)
        .fromTo(".h-film video", { scale: 1.3 }, { scale: 1, duration: 2.4 }, 0.3)
        .fromTo(".h-eyebrow", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 1.2 }, 0.6)
        .fromTo(".h-line > span", { yPercent: 115 }, { yPercent: 0, duration: 1.5, stagger: 0.12 }, 0.75)
        .fromTo(".h-copy", { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 1.3 }, 1.25)
        .fromTo(".h-cta > *", { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 1.2, stagger: 0.1 }, 1.4)
        .fromTo(".h-meta", { opacity: 0 }, { opacity: 1, duration: 1.4 }, 1.7);
      gsap.set(".h-anim", { opacity: 1 });

      // Scroll-out: content drifts up and the backdrop deepens.
      gsap.to(".h-content", { yPercent: -18, opacity: 0.2, ease: "none", scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true } });
      gsap.to(".h-bg", { yPercent: 12, ease: "none", scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true } });
      gsap.to(".h-film", { yPercent: -10, ease: "none", scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true } });
    }, el);
    film.current?.play().catch(() => {});
    return () => ctx.revert();
  }, [ready]);

  // Pause the film when the hero is off screen.
  useEffect(() => {
    const v = film.current;
    if (!v) return;
    const obs = new IntersectionObserver(([en]) => (en.isIntersecting ? v.play().catch(() => {}) : v.pause()), { threshold: 0.05 });
    obs.observe(v);
    return () => obs.disconnect();
  }, []);

  const link = (href: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    scrollToHash(href);
  };

  return (
    <section id="top" ref={root} className="relative h-[100svh] min-h-[640px] overflow-hidden bg-night" aria-label="Welcome">
      {/* Backdrop: the hotel's facade, deeply shaded */}
      <div className="h-bg h-anim absolute inset-0 opacity-0">
        <img src={img.heroExterior} alt="" className="h-full w-full object-cover object-[50%_35%]" fetchPriority="high" />
      </div>
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(12,11,9,0.97)_0%,rgba(12,11,9,0.86)_42%,rgba(12,11,9,0.55)_70%,rgba(12,11,9,0.7)_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(12,11,9,0.55)_0%,transparent_30%,transparent_65%,rgba(12,11,9,1)_100%)]" />
      <div className="grain pointer-events-none absolute inset-0 overflow-hidden" />

      {/* Film window (desktop) — a cut from the hotel's own reels */}
      <div className="h-film h-anim pointer-events-none absolute right-[6vw] top-1/2 hidden aspect-[4/5] h-[68vh] max-h-[720px] -translate-y-[46%] opacity-0 lg:block xl:right-[9vw]">
        <div className="absolute -inset-3 border border-gold/35" />
        <div className="relative h-full w-full overflow-hidden">
          <video
            ref={film}
            className="h-full w-full object-cover"
            src={img.heroFilm}
            poster={img.heroPoster}
            muted
            loop
            playsInline
            preload="auto"
            aria-hidden="true"
          />
        </div>
        <p className="eyebrow absolute -bottom-10 left-0 text-[0.58rem] text-stone">Filmed at Spring Inn · Rukpokwu</p>
      </div>

      {/* Mobile: the film fills the screen */}
      <div className="h-film h-anim absolute inset-0 opacity-0 lg:hidden">
        <video className="h-full w-full object-cover opacity-60" src={img.heroFilm} poster={img.heroPoster} muted loop playsInline autoPlay preload="metadata" aria-hidden="true" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(12,11,9,0.6)_0%,rgba(12,11,9,0.2)_35%,rgba(12,11,9,0.92)_80%)]" />
      </div>

      <div className="h-content relative z-10 mx-auto flex h-full max-w-[1500px] flex-col justify-end px-6 pb-24 pt-28 lg:justify-center lg:px-12 lg:pb-24">
        <div className="max-w-[44rem]">
          <div className="h-eyebrow h-anim flex items-center gap-4 opacity-0">
            <Ornament className="!w-16" />
            <p className="eyebrow text-gold-light">{HOTEL.name}</p>
          </div>
          <h1 className="display mt-[3.2vh] text-[clamp(2.7rem,min(7.2vw,10.5vh),6.8rem)] text-ivory">
            {LINES.map((l, i) => (
              <span key={l} className="h-line block overflow-hidden pb-[0.06em]">
                <span className={`block ${i === 2 ? "italic text-gold-light" : ""}`}>{l}</span>
              </span>
            ))}
          </h1>
          <p className="h-copy h-anim mt-[3.4vh] max-w-[30rem] text-[1.02rem] leading-relaxed text-sand/80 opacity-0">
            Away from the noise and close to everything. Calm rooms, freshly prepared food and a lounge made for unwinding. A home away from
            home, just off Airport Road.
          </p>
          <div className="h-cta mt-[4.4vh] flex flex-wrap gap-4">
            <a href="#book" onClick={link("#book")} className="btn btn-gold h-anim opacity-0">
              Book your stay <span className="arrow" />
            </a>
            <a href="#about" onClick={link("#about")} className="btn btn-ghost h-anim opacity-0">
              Explore the hotel
            </a>
          </div>
        </div>
      </div>

      <div className="h-meta h-anim absolute inset-x-0 bottom-0 z-10 hidden opacity-0 md:block">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between px-6 pb-6 lg:px-12">
          <p className="eyebrow text-[0.6rem] text-stone">{HOTEL.services}</p>
          <a href="#about" onClick={link("#about")} className="group flex items-center gap-3 text-stone" aria-label="Scroll to discover">
            <span className="eyebrow text-[0.6rem]">Scroll</span>
            <span className="relative h-12 w-px overflow-hidden bg-ivory/15">
              <span className="absolute inset-x-0 top-0 h-1/2 animate-[scrollcue_2.2s_ease-in-out_infinite] bg-gold" />
            </span>
          </a>
          <p className="eyebrow text-[0.6rem] text-stone">24/7 power · Rukpokwu, PH</p>
        </div>
      </div>
    </section>
  );
}
