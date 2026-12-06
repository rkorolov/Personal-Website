"use client";

import { useEffect, useRef } from "react";

/**
 * A homage to Hilma af Klint's "The Swan" series: a white swan descending from
 * the dark half, a black swan rising from the light half, beaks meeting at the
 * horizon. They drift together as the section scrolls into view.
 */
const LEFT_WING =
  "M186 158 C 160 116, 112 66, 34 52 C 44 64, 36 74, 48 82 C 40 90, 50 100, 62 102 C 56 112, 68 120, 82 121 C 80 131, 92 138, 106 139 C 108 149, 122 154, 136 155 C 144 165, 160 170, 178 174 Z";
const FEATHERS =
  "M60 70 C 100 84, 140 112, 176 156 M70 96 C 104 106, 136 126, 168 160 M92 118 C 118 126, 142 140, 164 166 M118 140 C 136 146, 150 154, 162 168";

function Swan({ body, accent, beak, feather }) {
  // drawn rising upward; beak tip at (200, 6)
  return (
    <svg viewBox="0 0 400 230" className="h-auto w-full" aria-hidden="true" overflow="visible">
      <g filter="url(#ink-rough)">
        {/* broad raised wings with scalloped primaries */}
        <path d={LEFT_WING} fill={body} />
        <path d={LEFT_WING} fill={body} transform="translate(400 0) scale(-1 1)" />
        {/* feather strokes */}
        <g fill="none" stroke={feather} strokeWidth="1.5" strokeOpacity="0.7" strokeLinecap="round">
          <path d={FEATHERS} />
          <path d={FEATHERS} transform="translate(400 0) scale(-1 1)" />
        </g>
        {/* body */}
        <ellipse cx="200" cy="176" rx="44" ry="34" fill={body} />
        {/* neck — an S curve up to the head */}
        <path d="M200 150 C 182 118, 222 88, 204 50 C 199 38, 199 28, 200 22" fill="none" stroke={body} strokeWidth="15" strokeLinecap="round" />
        <ellipse cx="200" cy="24" rx="9" ry="11" fill={body} />
        {/* face patch + beak */}
        <path d="M194 22 C 196 15, 204 15, 206 22 Z" fill={accent} />
        <path d="M195 17 L200 3 L205 17 Z" fill={beak} />
      </g>
    </svg>
  );
}

export default function SwanDivider() {
  const ref = useRef(null);
  const topRef = useRef(null);
  const botRef = useRef(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const set = (gap) => {
      if (topRef.current) topRef.current.style.transform = `translate(-50%, ${-gap}px) rotate(180deg)`;
      if (botRef.current) botRef.current.style.transform = `translate(-50%, ${gap}px)`;
    };
    if (reduced) return set(0);

    let raf = 0;
    const update = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // 0 when section top enters at the bottom, 1 when its center reaches viewport center
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh / 2 + r.height / 2)));
      set((1 - p) * 140);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={ref} className="relative h-[85vh] min-h-[520px] overflow-hidden" role="img" aria-label="a white swan and a black swan meeting at the horizon">
      <div className="absolute inset-x-0 top-0 h-1/2 bg-ink" />
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-paper" />
      {/* white swan, upside down, in the dark half */}
      <div ref={topRef} className="absolute bottom-1/2 left-1/2 w-[min(78vw,560px)] will-change-transform" style={{ transform: "translate(-50%, -140px) rotate(180deg)" }}>
        <Swan body="#F3ECDD" accent="#7E9DD8" beak="#C8442E" feather="#B9AE9A" />
      </div>
      {/* black swan, rising in the light half */}
      <div ref={botRef} className="absolute left-1/2 top-1/2 w-[min(78vw,560px)] will-change-transform" style={{ transform: "translate(-50%, 140px)" }}>
        <Swan body="#1B1714" accent="#D8C23C" beak="#C8442E" feather="#5A5048" />
      </div>
    </div>
  );
}
