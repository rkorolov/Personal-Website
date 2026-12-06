"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { geoOrthographic, geoPath, geoGraticule10, geoDistance } from "d3-geo";
import { feature, mesh } from "topojson-client";
import { starPoints } from "../shapes";

const SIZE = 600;
const R = 286;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/**
 * An ink-drawn globe of everywhere I've been. Drag to spin; click a pin to open the trip.
 * pins: [{ slug, city, country, lat, lng }]
 */
export default function Globe({ pins }) {
  const router = useRouter();
  const wrapRef = useRef(null);
  const [world, setWorld] = useState(null);
  const first = pins[0];
  const [rot, setRot] = useState(() => [first ? -first.lng : 0, first ? clamp(-first.lat * 0.7, -50, 50) : -20]);
  const drag = useRef(null);
  const moved = useRef(false);
  const paused = useRef(false);

  // load coastlines lazily so they don't weigh down the first paint
  useEffect(() => {
    let alive = true;
    Promise.all([import("world-atlas/land-110m.json"), import("world-atlas/countries-110m.json")]).then(([land, countries]) => {
      if (!alive) return;
      const l = land.default ?? land;
      const c = countries.default ?? countries;
      setWorld({
        land: feature(l, l.objects.land),
        borders: mesh(c, c.objects.countries, (a, b) => a !== b),
      });
    });
    return () => {
      alive = false;
    };
  }, []);

  // slow idle spin; stops while dragging/hovering, when off-screen, or with reduced motion
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    if (wrapRef.current) io.observe(wrapRef.current);
    let raf;
    const tick = () => {
      if (visible && !paused.current && !drag.current) setRot(([l, p]) => [l + 0.06, p]);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, []);

  const projection = useMemo(() => geoOrthographic().scale(R).translate([SIZE / 2, SIZE / 2]).rotate(rot).clipAngle(90), [rot]);
  const path = useMemo(() => geoPath(projection), [projection]);
  const graticule = useMemo(() => geoGraticule10(), []);
  const center = [-rot[0], -rot[1]];

  // drag via window listeners (not pointer capture) so clicks still reach the pins
  const onPointerDown = (e) => {
    const start = { x: e.clientX, y: e.clientY, rot };
    drag.current = start;
    moved.current = false;
    const k = 180 / (wrapRef.current?.clientWidth || SIZE);
    const move = (ev) => {
      const dx = ev.clientX - start.x;
      const dy = ev.clientY - start.y;
      if (Math.abs(dx) + Math.abs(dy) > 4) moved.current = true;
      setRot([start.rot[0] + dx * k, clamp(start.rot[1] - dy * k, -70, 70)]);
    };
    const up = () => {
      drag.current = null;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  };

  return (
    <div
      ref={wrapRef}
      className="relative mx-auto aspect-square w-full max-w-[560px] touch-pan-y select-none"
      onPointerEnter={() => (paused.current = true)}
      onPointerLeave={() => (paused.current = false)}
    >
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="h-full w-full cursor-grab overflow-visible active:cursor-grabbing"
        onPointerDown={onPointerDown}
        role="group"
        aria-label="globe of places I've traveled. Drag to spin, or use the list of postcards below."
      >
        <defs>
          <radialGradient id="globe-shade" cx="38%" cy="32%" r="75%">
            <stop offset="0%" stopColor="#F8F3E8" />
            <stop offset="70%" stopColor="#E7DCC4" />
            <stop offset="100%" stopColor="#D6C8AA" />
          </radialGradient>
        </defs>
        <circle cx={SIZE / 2} cy={SIZE / 2 + 14} r={R} fill="#1B1714" opacity="0.08" />
        <circle cx={SIZE / 2} cy={SIZE / 2} r={R} fill="url(#globe-shade)" stroke="#1B1714" strokeWidth="1.6" />
        <path d={path(graticule)} fill="none" stroke="#1B1714" strokeOpacity="0.12" strokeWidth="0.6" />
        {world && (
          <>
            <path d={path(world.land)} fill="#1B1714" fillOpacity="0.07" stroke="#1B1714" strokeWidth="1.1" strokeLinejoin="round" />
            <path d={path(world.borders)} fill="none" stroke="#1B1714" strokeOpacity="0.35" strokeWidth="0.5" strokeDasharray="2 2" />
          </>
        )}

        {pins.map((p) => {
          if (geoDistance([p.lng, p.lat], center) > Math.PI / 2 - 0.08) return null; // around the back
          const [x, y] = projection([p.lng, p.lat]).map((v) => Math.round(v * 10) / 10); // rounded: identical on server + client
          return (
            <a
              key={p.slug}
              href={`/travel/${p.slug}`}
              aria-label={`${p.city}, ${p.country}`}
              className="group outline-none"
              onClick={(e) => {
                e.preventDefault();
                if (!moved.current) router.push(`/travel/${p.slug}`);
              }}
            >
              <circle cx={x} cy={y} r="18" fill="transparent" />
              <polygon
                points={starPoints(x, y, 11, 4, 7, 0.35)}
                fill="#9C1C1C"
                className="origin-center transition-transform duration-200 [transform-box:fill-box] group-hover:scale-125 group-focus-visible:scale-125"
              />
              <text
                x={x + 14}
                y={y + 5}
                className="font-type"
                fontSize="15"
                fill="#1B1714"
                stroke="#F3ECDD"
                strokeWidth="4"
                paintOrder="stroke"
              >
                {p.city.toLowerCase()}
              </text>
            </a>
          );
        })}
      </svg>
      <p className="mt-2 text-center font-type text-xs text-ink-soft">drag to spin · click a star</p>
    </div>
  );
}
