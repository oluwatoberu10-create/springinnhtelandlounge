import { useEffect, useRef, useState } from "react";
import { REASONS } from "../data";

export function Why() {
  const [active, setActive] = useState(0);
  const list = useRef<HTMLOListElement>(null);

  // On scroll, the item nearest the middle of the screen becomes active (hover/focus also set it).
  useEffect(() => {
    const items = list.current?.querySelectorAll("li");
    if (!items) return;
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((en) => en.isIntersecting && setActive(Number((en.target as HTMLElement).dataset.i))),
      { rootMargin: "-48% 0px -48% 0px" },
    );
    items.forEach((li) => obs.observe(li));
    return () => obs.disconnect();
  }, []);

  return (
    <section id="why" className="relative overflow-hidden bg-ivory py-28 text-ink md:py-40" aria-labelledby="why-title">
      <div className="mx-auto max-w-[1500px] px-6 lg:px-12">
        <div className="grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p data-reveal className="eyebrow text-gold-deep">
              Why Spring Inn
            </p>
            <h2 id="why-title" data-reveal className="display mt-7 text-[clamp(2.6rem,5.4vw,5rem)]">
              Relaxation, made <em className="text-gold-deep">a little too easy.</em>
            </h2>

            <ol ref={list} className="mt-16 border-t border-ink/12">
              {REASONS.map((r, i) => (
                <li key={r.title} data-i={i} className="border-b border-ink/12">
                  <button
                    type="button"
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    onClick={() => setActive(i)}
                    className="group grid w-full grid-cols-[3.2rem_1fr] gap-x-4 py-8 text-left md:py-10"
                    aria-expanded={active === i}
                  >
                    <span className={`pt-2 font-sans text-[0.7rem] tracking-[0.2em] transition-colors duration-500 ${active === i ? "text-gold-deep" : "text-mist"}`}>0{i + 1}</span>
                    <span>
                      <span
                        className={`display block text-[clamp(1.8rem,3vw,2.6rem)] transition-all duration-700 ease-lux ${active === i ? "translate-x-2 text-ink" : "text-ink/45 group-hover:text-ink/75"}`}
                      >
                        {r.title}
                      </span>
                      <span
                        className={`grid transition-[grid-template-rows,opacity] duration-700 ease-lux ${active === i ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
                      >
                        <span className="overflow-hidden">
                          <span className="block max-w-md pt-4 text-[1rem] leading-[1.8] text-ink/70">{r.body}</span>
                          <img src={r.image} alt="" loading="lazy" className="mt-6 aspect-[4/3] w-full max-w-md object-cover lg:hidden" />
                        </span>
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </div>

          <div className="relative hidden lg:col-span-5 lg:col-start-8 lg:block">
            <div className="sticky top-28">
              <div className="frame relative aspect-[4/5]">
                {REASONS.map((r, i) => (
                  <img
                    key={r.image}
                    src={r.image}
                    alt=""
                    loading="lazy"
                    className={`!absolute inset-0 transition-[opacity,transform,clip-path] !duration-[1300ms] ${
                      active === i ? "scale-100 opacity-100 [clip-path:inset(0_0_0_0)]" : "scale-110 opacity-0 [clip-path:inset(0_0_0_100%)]"
                    }`}
                  />
                ))}
              </div>
              <div className="mt-5 flex items-center justify-between">
                <p className="eyebrow text-[0.58rem] text-mist">Spring Inn Hotel &amp; Lounge</p>
                <div className="flex gap-1.5" aria-hidden="true">
                  {REASONS.map((r, i) => (
                    <span key={r.title} className={`h-px transition-all duration-700 ${active === i ? "w-10 bg-gold-deep" : "w-4 bg-ink/20"}`} />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
