"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import "maplibre-gl/dist/maplibre-gl.css";

// Free vector tiles, no API key. Tinted to paper tones in globals.css (.city-map canvas).
const STYLE = "https://tiles.openfreemap.org/styles/positron";
import { PLACE_EVENT } from "./events";

/**
 * City hero: a street map with numbered pins + a taped card with the selected place's blurb.
 * Inline <Place> references in the post dispatch PLACE_EVENT to focus a pin here.
 */
export default function CityMap({ city, country, dateLabel, excerpt, lat, lng, zoom = 13, places }) {
  const sectionRef = useRef(null);
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef({});
  const [selected, setSelected] = useState(null);
  const [failed, setFailed] = useState(false);

  const place = places.find((p) => p.id === selected) ?? null;

  useEffect(() => {
    let map;
    let cancelled = false;
    (async () => {
      try {
        const maplibregl = (await import("maplibre-gl")).default;
        if (cancelled || !containerRef.current) return;
        const wide = window.matchMedia("(min-width: 768px)").matches;
        map = new maplibregl.Map({
          container: containerRef.current,
          style: STYLE,
          center: [lng, lat],
          zoom,
          cooperativeGestures: true, // page scroll stays page scroll; ctrl/⌘ + scroll or two fingers to move the map
          attributionControl: { compact: true },
        });
        mapRef.current = map;
        map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "bottom-right");
        map.on("error", (e) => console.warn("[map]", e?.error?.message));

        places.forEach((p) => {
          const el = document.createElement("button");
          el.type = "button";
          el.className = "place-pin";
          el.textContent = String(p.n);
          el.setAttribute("aria-label", `${p.n}. ${p.name}`);
          el.addEventListener("click", (ev) => {
            ev.stopPropagation();
            setSelected(p.id);
          });
          markersRef.current[p.id] = el;
          new maplibregl.Marker({ element: el }).setLngLat([p.lng, p.lat]).addTo(map);
        });

        if (places.length > 1) {
          const lngs = places.map((p) => p.lng);
          const lats = places.map((p) => p.lat);
          map.fitBounds(
            [
              [Math.min(...lngs), Math.min(...lats)],
              [Math.max(...lngs), Math.max(...lats)],
            ],
            { padding: wide ? { top: 80, bottom: 80, left: 460, right: 80 } : 50, maxZoom: 15, duration: 0 }
          );
        }
      } catch (err) {
        console.error("[map]", err);
        setFailed(true);
      }
    })();
    return () => {
      cancelled = true;
      map?.remove();
      mapRef.current = null;
      markersRef.current = {};
    };
  }, [lat, lng, zoom, places]);

  // highlight + fly to the selected pin
  useEffect(() => {
    Object.entries(markersRef.current).forEach(([id, el]) => el.classList.toggle("is-active", id === selected));
    if (!place || !mapRef.current) return;
    const wide = window.matchMedia("(min-width: 768px)").matches;
    mapRef.current.flyTo({
      center: [place.lng, place.lat],
      zoom: Math.max(mapRef.current.getZoom(), 15),
      offset: wide ? [180, 0] : [0, 0], // keep the pin clear of the card
      duration: 1200,
      essential: false, // respects prefers-reduced-motion
    });
  }, [selected, place]);

  // inline <Place> links in the post
  const focus = useCallback((id) => {
    setSelected(id);
    sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);
  useEffect(() => {
    const on = (e) => focus(e.detail?.id);
    window.addEventListener(PLACE_EVENT, on);
    return () => window.removeEventListener(PLACE_EVENT, on);
  }, [focus]);

  return (
    <section ref={sectionRef} className="relative scroll-mt-14 pt-14" aria-label={`map of ${city}`}>
      <div className="relative">
        <div ref={containerRef} className="city-map h-[62svh] w-full bg-paper-deep md:h-[80svh]" />
        {failed && (
          <p className="absolute inset-0 grid place-items-center font-type text-sm text-ink-soft">the map couldn&apos;t load. the places are listed below.</p>
        )}

        {/* the taped card: on top of the map on desktop, under it on phones */}
        <div className="relative z-10 mx-4 -mt-10 bg-[#F8F3E8] p-6 shadow-[0_12px_40px_rgba(27,23,20,0.25)] md:absolute md:left-8 md:top-8 md:m-0 md:max-h-[calc(100%-4rem)] md:w-[380px] md:overflow-y-auto">
          <span className="tape -top-3 left-1/2 -translate-x-1/2 -rotate-3" />
          <p className="font-type text-xs uppercase tracking-[0.25em] text-lacquer">postcard from {country?.toLowerCase()}</p>
          <h1 className="mt-1 font-display text-6xl italic leading-none">{city}</h1>
          {dateLabel && <p className="mt-2 font-type text-xs text-ink-soft">{dateLabel}</p>}

          <div className="mt-5 min-h-[7rem] border-y border-dashed border-ink/25 py-4" aria-live="polite">
            {place ? (
              <>
                <p className="flex items-center gap-2">
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-lacquer font-type text-xs text-paper">{place.n}</span>
                  {place.kind && <span className="font-type text-[11px] uppercase tracking-[0.2em] text-ink-soft">{place.kind}</span>}
                </p>
                <h2 className="mt-2 font-display text-2xl leading-tight">{place.name}</h2>
                {place.blurb && <p className="mt-1 leading-snug text-ink-soft">{place.blurb}</p>}
              </>
            ) : (
              <p className="italic leading-snug text-ink-soft">{excerpt ?? "Tap a pin to see where I went."}</p>
            )}
          </div>

          {places.length > 0 && (
            <ol className="mt-4 space-y-1.5 font-type text-sm">
              {places.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => setSelected(p.id)}
                    aria-pressed={selected === p.id}
                    className={`flex w-full items-baseline gap-3 text-left ${selected === p.id ? "text-lacquer" : ""}`}
                  >
                    <span className="w-4 shrink-0 text-ink-soft">{p.n}</span>
                    <span className="ink-link">{p.name}</span>
                  </button>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </section>
  );
}
