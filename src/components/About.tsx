import { HOTEL } from "../data";
import { Ornament } from "./Brand";

const A = "/assets/hotel";

export function About() {
  return (
    <section id="about" className="relative overflow-hidden bg-ivory py-28 text-ink md:py-40" aria-labelledby="about-title">
      <div className="mx-auto max-w-[1500px] px-6 lg:px-12">
        <div className="grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-5 lg:pt-10">
            <p data-reveal className="eyebrow text-gold-deep">
              Welcome to Spring Inn
            </p>
            <h2 id="about-title" data-reveal className="display mt-8 text-[clamp(2.4rem,4.6vw,4.4rem)]">
              The city is better when you have a <em className="text-gold-deep">peaceful place</em> to retreat to.
            </h2>
            <Ornament className="mt-10 !text-gold-deep" />
            <div data-reveal="stagger" className="mt-10 max-w-md space-y-6 text-[1.02rem] leading-[1.85] text-ink/75">
              <p data-reveal-item>
                Spring Inn Hotel &amp; Lounge is a lodge, VIP lounge and restaurant &amp; bar in Rukpokwu, just off Airport Road in Port
                Harcourt. It is a quiet base close to everything, whether you are home to see family or simply need a calm place to land.
              </p>
              <p data-reveal-item>
                The idea is simple: from the moment you walk through the door, your comfort is the priority. Rooms are clean and still, the
                food is freshly prepared, the power stays on around the clock, and the prices make sense.
              </p>
              <p data-reveal-item className="font-display text-[1.45rem] italic leading-snug text-ink">
                “Your home for comfort and peace, and a home away from home.”
              </p>
            </div>
          </div>

          {/* Editorial image composition */}
          <div className="relative lg:col-span-7">
            <div className="relative ml-auto w-[88%]">
              <div data-clip className="frame aspect-[4/3.1]">
                <img src={`${A}/facilities/dining-hall.webp`} alt="The dining room, set with marble-topped tables" loading="lazy" className="object-[50%_60%]" />
              </div>
              <p className="eyebrow mt-4 text-right text-[0.58rem] text-mist">The dining room</p>
            </div>
            <div className="relative -mt-36 w-[46%] md:-mt-52" data-parallax="0.2">
              <div data-clip className="frame aspect-[4/5] shadow-[0_40px_80px_-30px_rgba(12,11,9,0.55)] ring-8 ring-ivory">
                <img src={`${A}/gallery/lobby-lounge.webp`} alt="Teal velvet sofa beneath the glass staircase in the lobby" loading="lazy" />
              </div>
            </div>
            <div className="absolute -bottom-6 right-0 hidden w-[30%] md:block" data-parallax="0.35">
              <div data-clip className="frame aspect-[4/5]">
                <img src={`${A}/gallery/chandelier.webp`} alt="Crystal and gold chandelier above the stair" loading="lazy" />
              </div>
            </div>
          </div>
        </div>

        {/* At a glance */}
        <dl data-reveal="stagger" className="mt-28 grid gap-px overflow-hidden border-y border-ink/10 bg-ink/10 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Where", "12 Mike Amadi Street, off Airport Road, Rukpokwu"],
            ["What", "Lodge, VIP lounge, restaurant & bar"],
            ["Always on", "24/7 power, CCTV & on-site security"],
            ["Bookings", `Call ${HOTEL.phoneDisplay} or send a DM`],
          ].map(([k, v]) => (
            <div key={k} data-reveal-item className="bg-ivory px-2 py-9 sm:px-8">
              <dt className="eyebrow text-[0.6rem] text-gold-deep">{k}</dt>
              <dd className="mt-3 font-display text-[1.4rem] leading-snug">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
