"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

/*
 * The three horses from the "Return." drawing gallop across the page as you scroll.
 * Positions/sizes are in units of --k (the width the original 1200px drawing would have),
 * so the herd keeps the drawing's arrangement at every screen size.
 * To swap art: replace the PNGs in /public/images/horses (transparent background) and
 * update w/h/x/y below (in source-drawing pixels).
 */
const SOURCE = 1200;
const HERD = [
  { src: "/images/horses/horse-1.png", w: 379, h: 475, x: 0, y: 0, phase: 0 },
  { src: "/images/horses/horse-2.png", w: 329, h: 345, x: 307, y: 88, phase: 2.1 },
  { src: "/images/horses/horse-3.png", w: 386, h: 396, x: 595, y: 69, phase: 4.2 },
];
const GROUP_W = 981; // span of the herd in source pixels

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const k = (px) => `calc(var(--k) * ${(px / SOURCE).toFixed(4)})`;

export default function HorseGallop() {
  const sectionRef = useRef(null);
  const groupRef = useRef(null);
  const horseRefs = useRef([]);
  const textARef = useRef(null);
  const textBRef = useRef(null);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = (e) => setReduced(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const group = groupRef.current;
    if (!section || !group) return;

    if (reduced) {
      group.style.transform = `translateX(calc(50vw - ${k(GROUP_W / 2)}))`;
      horseRefs.current.forEach((el) => el && (el.style.transform = ""));
      return;
    }

    let raf = 0;
    const update = () => {
      raf = 0;
      const rect = section.getBoundingClientRect();
      const p = clamp(-rect.top / (rect.height - window.innerHeight));

      // herd enters fully off-screen left, leaves fully off-screen right
      group.style.transform = `translateX(calc(${(p - 1).toFixed(4)} * ${k(GROUP_W)} + ${(p * 100).toFixed(2)}vw))`;

      // rocking-horse gallop: pitch forward/back and bound, driven by scroll
      horseRefs.current.forEach((el, i) => {
        if (!el) return;
        const ph = p * 42 + HERD[i].phase;
        const pitch = Math.sin(ph) * 6;
        const lift = Math.max(0, Math.sin(ph + 0.6)) * 4;
        el.style.transform = `translateY(${(-lift).toFixed(2)}%) rotate(${pitch.toFixed(2)}deg)`;
      });

      if (textARef.current) textARef.current.style.opacity = clamp(1 - Math.abs(p - 0.25) / 0.22).toFixed(3);
      if (textBRef.current) textBRef.current.style.opacity = clamp(1 - Math.abs(p - 0.72) / 0.2).toFixed(3);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [reduced]);

  return (
    <section
      ref={sectionRef}
      aria-label="three horses galloping across the page"
      className={reduced ? "relative h-[90vh]" : "relative h-[230vh]"}
      style={{ "--k": "max(78vw, 620px)" }}
    >
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div className="pointer-events-none absolute inset-x-0 top-[14%] px-6 text-center">
          <div ref={textARef} style={{ opacity: reduced ? 1 : 0 }}>
            <p className="font-display text-5xl italic sm:text-7xl">amor fati.</p>
            <p className="mt-2 font-type text-xs text-ink-soft sm:text-sm">(noun / latin) — to love everything that shaped you</p>
          </div>
          <div ref={textBRef} className="absolute inset-x-0 top-0" style={{ opacity: 0 }}>
            <p className="font-display text-5xl italic sm:text-7xl">keep running →</p>
          </div>
        </div>

        <div
          ref={groupRef}
          className="absolute left-0 top-[36%] will-change-transform"
          style={{ width: k(GROUP_W), transform: `translateX(calc(-1 * ${k(GROUP_W)}))` }}
        >
          {HERD.map((h, i) => (
            <div
              key={h.src}
              ref={(el) => (horseRefs.current[i] = el)}
              className="absolute origin-[50%_75%]"
              style={{ left: k(h.x), top: k(h.y), width: k(h.w) }}
            >
              <Image src={h.src} alt="" width={h.w} height={h.h} className="h-auto w-full select-none" draggable={false} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
