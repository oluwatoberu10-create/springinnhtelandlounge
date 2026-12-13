import { EXPERIENCES } from "../data";

export function Experiences() {
  return (
    <section id="experiences" className="relative bg-ink py-28 md:py-40" aria-labelledby="exp-title">
      <div className="mx-auto max-w-[1500px] px-6 lg:px-12">
        <div className="mx-auto max-w-3xl text-center">
          <p data-reveal className="eyebrow text-gold">
            Lounge · Dining · Bar
          </p>
          <h2 id="exp-title" data-reveal className="display mt-7 text-[clamp(2.6rem,6vw,5.6rem)]">
            Come to relax. <em className="text-gold-light">Stay for the food.</em>
          </h2>
          <p data-reveal className="mx-auto mt-8 max-w-xl text-[1.02rem] leading-[1.85] text-sand/70">
            Everything you need sits under one roof: a VIP lounge, a green lounge with a pool table, a restaurant and a bar. There is no
            need to go anywhere else.
          </p>
        </div>

        <div className="mt-24 space-y-32 md:mt-32 md:space-y-48">
          {EXPERIENCES.map((x, i) => {
            const flip = i % 2 === 1;
            return (
              <article key={x.id} className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10" aria-labelledby={`exp-${x.id}`}>
                <div className={`relative lg:col-span-7 ${flip ? "lg:order-2 lg:col-start-6" : ""}`}>
                  <div data-clip className="frame aspect-[4/5] w-[80%] max-w-[540px]">
                    <img src={x.images[0].src} alt={x.images[0].alt} loading="lazy" />
                  </div>
                  <div className="absolute -bottom-12 right-0 w-[42%] max-w-[300px] lg:right-[6%]" data-parallax="0.3">
                    <div data-clip className="frame aspect-[4/5] ring-[10px] ring-ink">
                      <img src={x.images[1].src} alt={x.images[1].alt} loading="lazy" />
                    </div>
                  </div>
                  <span
                    className="display pointer-events-none absolute -top-10 left-2 select-none text-[clamp(5rem,12vw,11rem)] leading-none text-gold/10"
                    aria-hidden="true"
                    data-parallax="0.5"
                  >
                    0{i + 1}
                  </span>
                </div>
                <div className={`lg:col-span-4 ${flip ? "lg:order-1 lg:col-start-1" : "lg:col-start-9"}`} data-reveal="stagger">
                  <p data-reveal-item className="eyebrow text-gold">
                    {x.kicker}
                  </p>
                  <h3 id={`exp-${x.id}`} data-reveal-item className="display mt-6 text-[clamp(2.3rem,4vw,3.6rem)]">
                    {x.title}
                  </h3>
                  <p data-reveal-item className="mt-7 text-[1.02rem] leading-[1.85] text-sand/75">
                    {x.body}
                  </p>
                  {x.quote && (
                    <blockquote data-reveal-item className="mt-9 border-l border-gold/50 pl-6 font-display text-[1.45rem] italic leading-snug text-gold-light">
                      “{x.quote}”
                    </blockquote>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
