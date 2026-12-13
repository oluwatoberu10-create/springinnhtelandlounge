import { img } from "../data";

/** The hotel's own crest (from its Instagram profile) beside a typeset wordmark. */
export function Brand({ compact = false, className = "" }: { compact?: boolean; className?: string }) {
  return (
    <span className={`flex items-center gap-3 ${className}`}>
      <img
        src={img.crest}
        alt=""
        width={44}
        height={44}
        className={`${compact ? "h-9 w-9" : "h-11 w-11"} rounded-full ring-1 ring-gold/40`}
      />
      <span className="flex flex-col leading-none">
        <span className="font-display text-[1.32rem] font-normal tracking-[0.04em] text-ivory">Spring Inn</span>
        <span className="mt-1 text-[0.5rem] font-medium uppercase tracking-[0.42em] text-gold">Hotel &amp; Lounge</span>
      </span>
    </span>
  );
}

/** A small ornamental divider in the spirit of the crest's scrollwork. */
export function Ornament({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 12" className={`h-3 w-28 text-gold ${className}`} aria-hidden="true">
      <path d="M0 6h46M74 6h46" stroke="currentColor" strokeWidth="0.75" />
      <path d="M60 1.5 64.5 6 60 10.5 55.5 6Z" fill="none" stroke="currentColor" strokeWidth="0.75" />
      <circle cx="50" cy="6" r="1" fill="currentColor" />
      <circle cx="70" cy="6" r="1" fill="currentColor" />
    </svg>
  );
}
