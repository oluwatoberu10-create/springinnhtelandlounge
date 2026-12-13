import { useCallback, useEffect, useRef, useState } from "react";
import { About } from "./components/About";
import { Booking } from "./components/Booking";
import { Experiences } from "./components/Experiences";
import { Footer } from "./components/Footer";
import { Gallery } from "./components/Gallery";
import { Hero } from "./components/Hero";
import { Location } from "./components/Location";
import { Nav } from "./components/Nav";
import { Preloader } from "./components/Preloader";
import { Reviews } from "./components/Reviews";
import { Rooms } from "./components/Rooms";
import { Why } from "./components/Why";
import type { RoomTypeId } from "./pricing";
import { initScrollMotion, scrollToHash, startSmoothScroll, stopScroll } from "./lib/motion";

export default function App() {
  const [ready, setReady] = useState(false);
  const [roomPreset, setRoomPreset] = useState<{ id: RoomTypeId; n: number } | null>(null);
  const main = useRef<HTMLElement>(null);

  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    startSmoothScroll();
    stopScroll(true);
  }, []);

  const onReady = useCallback(() => {
    stopScroll(false);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready || !main.current) return;
    const cleanup = initScrollMotion(document.body);
    if (location.hash && location.hash.length > 1) setTimeout(() => scrollToHash(location.hash), 300);
    return cleanup;
  }, [ready]);

  return (
    <>
      <a href="#book" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:bg-gold focus:px-4 focus:py-2 focus:text-night">
        Skip to booking
      </a>
      <Preloader onDone={onReady} />
      <Nav ready={ready} />
      <main ref={main}>
        <Hero ready={ready} />
        <About />
        <Rooms onEnquire={(id) => setRoomPreset((p) => ({ id, n: (p?.n ?? 0) + 1 }))} />
        <Experiences />
        <Gallery />
        <Why />
        <Reviews />
        <Booking roomPreset={roomPreset} />
        <Location />
      </main>
      <Footer />
    </>
  );
}
