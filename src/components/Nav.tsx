import { useEffect, useRef, useState } from "react";
import { HOTEL, NAV } from "../data";
import { gsap, prefersReducedMotion, scrollToHash, stopScroll } from "../lib/motion";
import { Brand } from "./Brand";

function go(e: React.MouseEvent<HTMLAnchorElement>, href: string, after?: () => void) {
  e.preventDefault();
  after?.();
  setTimeout(() => scrollToHash(href), after ? 350 : 0);
}

export function Nav({ ready }: { ready: boolean }) {
  const [solid, setSolid] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");
  const bar = useRef<HTMLElement>(null);
  const menu = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setSolid(y > 60);
      setHidden(y > 500 && y > last + 4);
      if (y < last - 4) setHidden(false);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Active section highlighting
  useEffect(() => {
    const ids = [...NAV.map((n) => n.href.slice(1)), "book"];
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => en.isIntersecting && setActive("#" + en.target.id));
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!ready || !bar.current) return;
    if (prefersReducedMotion()) return void gsap.set(bar.current, { opacity: 1 });
    gsap.fromTo(bar.current, { opacity: 0, y: -20 }, { opacity: 1, y: 0, duration: 1.2, ease: "power3.out", delay: 0.9 });
  }, [ready]);

  useEffect(() => {
    const m = menu.current;
    if (!m) return;
    stopScroll(open);
    if (open) {
      gsap.set(m, { display: "flex" });
      gsap.fromTo(m, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.9, ease: "expo.inOut" });
      gsap.fromTo(m.querySelectorAll(".mi"), { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.9, ease: "expo.out", stagger: 0.06, delay: 0.35 });
    } else if (m.style.display === "flex") {
      gsap.to(m, { clipPath: "inset(0 0 100% 0)", duration: 0.7, ease: "expo.inOut", onComplete: () => void gsap.set(m, { display: "none" }) });
    }
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,backdrop-filter,transform,border-color] duration-700 ease-lux ${
          solid ? "border-b border-gold/15 bg-night/85 backdrop-blur-md" : "border-b border-transparent bg-transparent"
        } ${hidden && !open ? "-translate-y-full" : "translate-y-0"}`}
      >
        <nav ref={bar} style={{ opacity: 0 }} className={`mx-auto flex max-w-[1500px] items-center justify-between px-6 transition-[padding] duration-700 lg:px-12 ${solid ? "py-3" : "py-6"}`} aria-label="Primary">
          <a href="#top" onClick={(e) => go(e, "#top")} aria-label="Spring Inn Hotel & Lounge, back to top">
            <Brand compact={solid} />
          </a>
          <ul className="hidden items-center gap-9 lg:flex">
            {NAV.map((n) => (
              <li key={n.href}>
                <a
                  href={n.href}
                  onClick={(e) => go(e, n.href)}
                  aria-current={active === n.href}
                  className={`link-underline pb-1 text-[0.7rem] uppercase tracking-[0.24em] transition-colors duration-500 ${active === n.href ? "text-gold-light" : "text-ivory/80 hover:text-ivory"}`}
                >
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-4">
            <a href={`tel:${HOTEL.phoneIntl}`} className="hidden text-[0.72rem] tracking-[0.14em] text-ivory/70 transition-colors hover:text-gold-light xl:block">
              {HOTEL.phoneDisplay}
            </a>
            <a href="#book" onClick={(e) => go(e, "#book")} className="btn btn-gold hidden !px-6 !py-3 sm:inline-flex">
              Book a stay
            </a>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              className="relative z-[60] flex h-11 w-11 flex-col items-center justify-center gap-[7px] lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
            >
              <span className={`h-px w-7 bg-ivory transition-transform duration-500 ${open ? "translate-y-[4px] rotate-45" : ""}`} />
              <span className={`h-px w-7 bg-ivory transition-transform duration-500 ${open ? "-translate-y-[4px] -rotate-45" : ""}`} />
            </button>
          </div>
        </nav>
      </header>

      <div
        ref={menu}
        id="mobile-menu"
        className="fixed inset-0 z-40 hidden flex-col justify-between bg-ink px-6 pb-10 pt-28 lg:hidden"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
      >
        <ul className="flex flex-col gap-2">
          {[...NAV, { href: "#book", label: "Book a stay" }].map((n, i) => (
            <li key={n.href} className="overflow-hidden">
              <a href={n.href} onClick={(e) => go(e, n.href, () => setOpen(false))} className="mi display flex items-baseline gap-4 py-1 text-[2.6rem] text-ivory">
                <span className="font-sans text-[0.65rem] tracking-[0.2em] text-gold">0{i + 1}</span>
                {n.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="mi space-y-2 text-sm text-stone">
          <a href={`tel:${HOTEL.phoneIntl}`} className="block text-lg text-gold-light">
            {HOTEL.phoneDisplay}
          </a>
          <p>{HOTEL.addressOneLine}</p>
        </div>
      </div>
    </>
  );
}
