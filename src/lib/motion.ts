import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let lenis: Lenis | null = null;

export function startSmoothScroll() {
  if (prefersReducedMotion() || lenis) return lenis;
  lenis = new Lenis({ duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 4), smoothWheel: true });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis?.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  return lenis;
}

export function stopScroll(stop: boolean) {
  if (!lenis) {
    document.documentElement.style.overflow = stop ? "hidden" : "";
    return;
  }
  if (stop) lenis.stop();
  else lenis.start();
}

/** Smoothly scroll to an in-page anchor such as "#rooms". */
export function scrollToHash(hash: string) {
  const el = document.querySelector(hash) as HTMLElement | null;
  if (!el) return;
  // Sections can change height mid-scroll (the "Why" accordion follows the scroll), so settle on the target at the end.
  if (lenis)
    lenis.scrollTo(el, {
      duration: 1.6,
      onComplete: () => {
        if (Math.abs(el.getBoundingClientRect().top) > 2) lenis?.scrollTo(el, { duration: 0.5 });
      },
    });
  else el.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
  history.replaceState(null, "", hash);
}

/**
 * Scroll-driven reveals, wired by data attributes so components stay declarative:
 *  data-reveal            fade + rise ("stagger" on a parent staggers its [data-reveal-item] children)
 *  data-clip              image curtain reveal; its first img/video settles from a slight zoom
 *  data-parallax="0.15"   gentle vertical drift relative to scroll
 */
export function initScrollMotion(root: HTMLElement) {
  if (prefersReducedMotion()) return () => {};
  const ctx = gsap.context(() => {
    gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
      const items = el.dataset.reveal === "stagger" ? el.querySelectorAll("[data-reveal-item]") : null;
      if (items && items.length) {
        gsap.set(el, { opacity: 1 });
        gsap.from(items, {
          opacity: 0,
          y: 36,
          duration: 1.2,
          ease: "power3.out",
          stagger: 0.09,
          scrollTrigger: { trigger: el, start: "top 85%" },
        });
      } else {
        gsap.fromTo(
          el,
          { opacity: 0, y: 40 },
          { opacity: 1, y: 0, duration: 1.3, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%" } },
        );
      }
    });

    gsap.utils.toArray<HTMLElement>("[data-clip]").forEach((el) => {
      const media = el.querySelector("img, video");
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 85%" } });
      tl.fromTo(el, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, ease: "expo.inOut" });
      if (media) tl.fromTo(media, { scale: 1.25 }, { scale: 1, duration: 2, ease: "expo.out" }, 0.1);
    });

    gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
      const amt = parseFloat(el.dataset.parallax || "0.12");
      gsap.fromTo(
        el,
        { yPercent: amt * 50 },
        {
          yPercent: -amt * 50,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
        },
      );
    });
  }, root);
  requestAnimationFrame(() => ScrollTrigger.refresh());
  return () => ctx.revert();
}

export { gsap, ScrollTrigger };
