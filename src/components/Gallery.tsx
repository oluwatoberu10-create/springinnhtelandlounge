import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { GALLERY, HOTEL, type GalleryItem } from "../data";
import { gsap, prefersReducedMotion, ScrollTrigger, stopScroll } from "../lib/motion";

const TAGS = ["All", "Rooms", "Lounge", "Dining", "Spaces"] as const;

function Tile({ item, onOpen }: { item: GalleryItem; onOpen: () => void }) {
  const vid = useRef<HTMLVideoElement>(null);
  const hover = (on: boolean) => {
    const v = vid.current;
    if (!v) return;
    if (on) v.play().catch(() => {});
    else v.pause();
  };
  return (
    <button
      type="button"
      onClick={onOpen}
      onMouseEnter={() => hover(true)}
      onMouseLeave={() => hover(false)}
      className="g-tile frame group mb-4 block w-full break-inside-avoid text-left md:mb-6"
      aria-label={`Open ${item.video ? "video" : "photo"}: ${item.alt}`}
    >
      <div className={item.video ? "aspect-[9/16]" : item.shape === "square" ? "aspect-square" : "aspect-[4/5]"}>
        {item.video ? (
          <video ref={vid} src={item.video} poster={item.src} muted loop playsInline preload="none" className="h-full w-full object-cover" />
        ) : (
          <img src={item.src} alt="" loading="lazy" />
        )}
      </div>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-night/75 via-night/0 to-night/0 opacity-0 transition-opacity duration-700 group-hover:opacity-100 group-focus-visible:opacity-100" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex translate-y-3 items-end justify-between gap-4 p-5 opacity-0 transition-all duration-700 ease-lux group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
        <span className="font-display text-[1.15rem] leading-tight text-ivory">{item.alt}</span>
        <span className="eyebrow shrink-0 text-[0.55rem] text-gold-light">{item.tag}</span>
      </div>
      {item.video && (
        <span className="pointer-events-none absolute left-4 top-4 flex items-center gap-2 bg-night/55 px-3 py-2 backdrop-blur-sm">
          <svg viewBox="0 0 10 12" className="h-2.5 w-2.5 fill-gold-light" aria-hidden="true">
            <path d="M0 0l10 6-10 6z" />
          </svg>
          <span className="eyebrow text-[0.52rem] text-ivory">Reel</span>
        </span>
      )}
    </button>
  );
}

function Lightbox({ items, index, onClose, onStep }: { items: GalleryItem[]; index: number; onClose: () => void; onStep: (d: number) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const media = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const item = items[index];

  useEffect(() => {
    stopScroll(true);
    const prev = document.activeElement as HTMLElement | null;
    closeBtn.current?.focus();
    if (!prefersReducedMotion()) gsap.fromTo(box.current, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: "power2.out" });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onStep(1);
      if (e.key === "ArrowLeft") onStep(-1);
      if (e.key === "Tab" && box.current) {
        const f = box.current.querySelectorAll<HTMLElement>("button, video[controls]");
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      stopScroll(false);
      prev?.focus();
    };
  }, [onClose, onStep]);

  useEffect(() => {
    if (!prefersReducedMotion() && media.current)
      gsap.fromTo(media.current, { opacity: 0, scale: 0.97 }, { opacity: 1, scale: 1, duration: 0.8, ease: "expo.out" });
  }, [index]);

  return (
    <div ref={box} className="fixed inset-0 z-[90] flex flex-col bg-night/95 backdrop-blur-xl" role="dialog" aria-modal="true" aria-label="Gallery viewer">
      <div className="flex items-center justify-between px-6 py-5 lg:px-12">
        <p className="eyebrow text-[0.6rem] text-stone">
          <span className="text-gold-light">{String(index + 1).padStart(2, "0")}</span> / {String(items.length).padStart(2, "0")} · {item.tag}
        </p>
        <button ref={closeBtn} type="button" onClick={onClose} className="eyebrow flex items-center gap-3 py-2 text-ivory transition-colors hover:text-gold-light">
          Close
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true">
            <path d="M5 5l14 14M19 5 5 19" />
          </svg>
        </button>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 pb-4 sm:px-20" onClick={(e) => e.target === e.currentTarget && onClose()}>
        <div ref={media} key={item.src} className="flex h-full max-h-full items-center justify-center">
          {item.video ? (
            <video src={item.video} poster={item.src} controls autoPlay playsInline className="max-h-[78vh] w-auto max-w-full bg-coal" />
          ) : (
            <img src={item.src} alt={item.alt} className="max-h-[78vh] w-auto max-w-full object-contain" />
          )}
        </div>
        {[
          [-1, "Previous", "left-2 sm:left-6", "M15 5 8 12l7 7"],
          [1, "Next", "right-2 sm:right-6", "M9 5l7 7-7 7"],
        ].map(([d, label, pos, path]) => (
          <button
            key={label as string}
            type="button"
            onClick={() => onStep(d as number)}
            className={`absolute top-1/2 ${pos} flex h-12 w-12 -translate-y-1/2 items-center justify-center border border-ivory/25 bg-night/40 text-ivory backdrop-blur transition-colors duration-500 hover:border-gold hover:bg-gold hover:text-night`}
            aria-label={`${label}`}
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
              <path d={path as string} />
            </svg>
          </button>
        ))}
      </div>
      <p className="px-6 pb-6 text-center font-display text-lg text-sand/80">{item.alt}</p>
    </div>
  );
}

export function Gallery() {
  const [tag, setTag] = useState<(typeof TAGS)[number]>("All");
  const [open, setOpen] = useState<number | null>(null);
  const grid = useRef<HTMLDivElement>(null);
  const items = useMemo(() => (tag === "All" ? GALLERY : GALLERY.filter((g) => g.tag === tag)), [tag]);

  const step = useCallback((d: number) => setOpen((o) => (o === null ? o : (o + d + items.length) % items.length)), [items.length]);
  const close = useCallback(() => setOpen(null), []);

  // Staggered reveal of tiles, on first view and after each filter change.
  useEffect(() => {
    const el = grid.current;
    if (!el || prefersReducedMotion()) return;
    const tiles = el.querySelectorAll(".g-tile");
    const ctx = gsap.context(() => {
      gsap.fromTo(
        tiles,
        { opacity: 0, y: 50 },
        { opacity: 1, y: 0, duration: 1.2, ease: "power3.out", stagger: { each: 0.06, from: "start" }, scrollTrigger: { trigger: el, start: "top 85%" } },
      );
    }, el);
    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [items]);

  return (
    <section id="gallery" className="relative bg-night py-28 md:py-40" aria-labelledby="gallery-title">
      <div className="mx-auto max-w-[1500px] px-6 lg:px-12">
        <div className="flex flex-col justify-between gap-10 lg:flex-row lg:items-end">
          <div>
            <p data-reveal className="eyebrow text-gold">
              Gallery
            </p>
            <h2 id="gallery-title" data-reveal className="display mt-7 text-[clamp(2.6rem,6vw,5.6rem)]">
              Inside <em className="text-gold-light">Spring Inn.</em>
            </h2>
          </div>
          <div data-reveal className="flex flex-wrap gap-x-7 gap-y-3" role="group" aria-label="Filter gallery">
            {TAGS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTag(t)}
                aria-pressed={tag === t}
                className={`link-underline eyebrow pb-1.5 text-[0.65rem] transition-colors duration-500 ${tag === t ? "text-gold-light [background-size:100%_1px]" : "text-stone hover:text-ivory"}`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div ref={grid} className="mt-16 columns-2 gap-4 md:mt-20 md:columns-3 md:gap-6 xl:columns-4">
          {items.map((it, i) => (
            <Tile key={it.src} item={it} onOpen={() => setOpen(i)} />
          ))}
        </div>

        <div data-reveal className="mt-16 flex flex-col items-center gap-5 text-center">
          <p className="text-sand/60">More moments, every week, on Instagram.</p>
          <a href={HOTEL.instagram} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
            Follow {HOTEL.instagramHandle} <span className="arrow" />
          </a>
        </div>
      </div>
      {open !== null && <Lightbox items={items} index={open} onClose={close} onStep={step} />}
    </section>
  );
}
