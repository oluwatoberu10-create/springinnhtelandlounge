import { HOTEL, NAV } from "../data";
import { scrollToHash } from "../lib/motion";
import { Brand, Ornament } from "./Brand";

const YEAR = new Date().getFullYear();

export function Footer() {
  const go = (href: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    scrollToHash(href);
  };
  return (
    <footer className="relative overflow-hidden bg-night pt-28" aria-labelledby="footer-title">
      <div className="mx-auto max-w-[1500px] px-6 lg:px-12">
        <div data-reveal className="flex flex-col items-center text-center">
          <Ornament />
          <h2 id="footer-title" className="display mt-8 max-w-4xl text-[clamp(2.6rem,6.4vw,6rem)]">
            Your quiet haven <em className="text-gold-light">awaits.</em>
          </h2>
          <a href="#book" onClick={go("#book")} className="btn btn-gold mt-12">
            Book your stay <span className="arrow" />
          </a>
        </div>

        <div className="hairline mt-24" />

        <div className="grid gap-12 py-20 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Brand />
            <p className="mt-7 max-w-xs text-[0.92rem] leading-[1.8] text-stone">
              A hotel, VIP lounge, restaurant and bar in Port Harcourt. Your home for comfort and peace, and a home away from home.
            </p>
          </div>
          <nav className="lg:col-span-2 lg:col-start-6" aria-label="Footer">
            <p className="eyebrow text-[0.6rem] text-gold">Explore</p>
            <ul className="mt-6 space-y-3">
              {[...NAV, { href: "#book", label: "Book a stay" }].map((n) => (
                <li key={n.href}>
                  <a href={n.href} onClick={go(n.href)} className="link-underline text-[0.92rem] text-sand/80 hover:text-ivory">
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="lg:col-span-3">
            <p className="eyebrow text-[0.6rem] text-gold">Visit</p>
            <address className="mt-6 text-[0.92rem] not-italic leading-[1.8] text-sand/80">
              {HOTEL.addressLines.map((l) => (
                <span key={l} className="block">
                  {l}
                </span>
              ))}
            </address>
          </div>
          <div className="lg:col-span-2">
            <p className="eyebrow text-[0.6rem] text-gold">Contact</p>
            <ul className="mt-6 space-y-3 text-[0.92rem]">
              <li>
                <a href={`tel:${HOTEL.phoneIntl}`} className="link-underline text-sand/80 hover:text-ivory">
                  {HOTEL.phoneDisplay}
                </a>
              </li>
              <li>
                <a href={HOTEL.instagram} target="_blank" rel="noopener noreferrer" className="link-underline text-sand/80 hover:text-ivory">
                  Instagram
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 border-t border-ivory/10 py-8 text-[0.75rem] text-mist sm:flex-row">
          <p>© {YEAR} Spring Inn Hotel &amp; Lounge. All rights reserved.</p>
          <a href="#top" onClick={go("#top")} className="eyebrow text-[0.58rem] transition-colors hover:text-gold-light">
            Back to top ↑
          </a>
        </div>
      </div>

      <p
        className="display pointer-events-none select-none whitespace-nowrap text-center text-[19vw] leading-[0.75] text-transparent [-webkit-text-stroke:1px_rgba(201,162,75,0.16)]"
        aria-hidden="true"
      >
        Spring Inn
      </p>
    </footer>
  );
}
