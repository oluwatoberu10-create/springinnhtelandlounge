import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "../lib/motion";
import { img } from "../data";

/** Opening curtain: crest, a drawn gold rule and the name, then the page lifts into view. */
export function Preloader({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current!;
    if (prefersReducedMotion()) {
      el.style.display = "none";
      onDone();
      return;
    }
    const heroImg = new Image();
    heroImg.src = img.heroExterior;
    const loaded = new Promise<void>((res) => {
      if (heroImg.complete) res();
      heroImg.onload = heroImg.onerror = () => res();
      setTimeout(res, 2500);
    });

    const ctx = gsap.context(() => {
      const tl = gsap.timeline();
      tl.from(".pl-crest", { opacity: 0, scale: 0.86, duration: 1.1, ease: "power3.out" })
        .from(".pl-rule", { scaleX: 0, duration: 1.1, ease: "expo.inOut" }, "-=0.6")
        .from(".pl-word span", { yPercent: 110, duration: 0.9, ease: "expo.out", stagger: 0.035 }, "-=0.7")
        .from(".pl-sub", { opacity: 0, duration: 0.8 }, "-=0.5");
      tl.add(() => {
        loaded.then(() => {
          const out = gsap.timeline({ onComplete: () => (el.style.display = "none") });
          out
            .to(".pl-inner", { opacity: 0, y: -24, duration: 0.7, ease: "power2.in" })
            .add(onDone, "-=0.15")
            .to(el, { clipPath: "inset(0% 0% 100% 0%)", duration: 1.2, ease: "expo.inOut" }, "-=0.1");
        });
      }, "+=0.35");
    }, el);
    return () => ctx.revert();
  }, [onDone]);

  const word = "Spring Inn";
  return (
    <div
      ref={root}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-night"
      style={{ clipPath: "inset(0% 0% 0% 0%)" }}
      aria-hidden="true"
    >
      <div className="pl-inner flex flex-col items-center">
        <img src={img.crest} alt="" className="pl-crest h-24 w-24 rounded-full" />
        <div className="pl-rule mt-8 h-px w-44 bg-gradient-to-r from-transparent via-gold to-transparent" />
        <div className="pl-word display mt-6 flex overflow-hidden text-4xl text-ivory sm:text-5xl">
          {word.split("").map((c, i) => (
            <span key={i} className="inline-block">
              {c === " " ? " " : c}
            </span>
          ))}
        </div>
        <p className="pl-sub eyebrow mt-4 text-gold">Hotel &amp; Lounge · Port Harcourt</p>
      </div>
    </div>
  );
}
