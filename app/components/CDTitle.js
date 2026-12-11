"use client";

import { useEffect, useState } from "react";
import { PLAYBACK_EVENT, requestPlay } from "./music/useNowPlaying";
import { starPoints } from "./shapes";

/**
 * The title "CD": a navy disc with my name where the artist would go.
 * Click / tap (or Enter) to spin it, and play my latest Spotify track (via the music dock).
 * It keeps spinning while the song plays.
 */
export default function CDTitle({ topLine = "the blog of", first = "RUSLANA", last = "KOROLOV" }) {
  const [playing, setPlaying] = useState(false);

  // follow the real playback state from the music dock (if Spotify is connected)
  useEffect(() => {
    const on = (e) => setPlaying(Boolean(e.detail?.playing));
    window.addEventListener(PLAYBACK_EVENT, on);
    return () => window.removeEventListener(PLAYBACK_EVENT, on);
  }, []);
  const rim = "ENGINEERING  ·  PAINTINGS  ·  TRAVEL  ·  PER ASPERA AD ASTRA  ·  ℗ 2026  ·  ";

  return (
    <button
      type="button"
      onClick={() => {
        setPlaying((p) => !p);
        requestPlay();
      }}
      aria-pressed={playing}
      aria-label={`${first} ${last}: ${playing ? "stop" : "play"} the record`}
      className="group relative block aspect-square w-full rounded-full focus:outline-none focus-visible:ring-4 focus-visible:ring-lacquer/50"
    >
      <svg
        viewBox="0 0 400 400"
        className={`h-full w-full drop-shadow-[0_18px_30px_rgba(27,23,20,0.35)] ${playing ? "cd-spin" : "transition-transform duration-700 group-hover:rotate-[8deg]"}`}
      >
        <defs>
          <mask id="cd-hole">
            <rect width="400" height="400" fill="white" />
            <circle cx="200" cy="200" r="19" fill="black" />
          </mask>
          <radialGradient id="cd-sheen" cx="35%" cy="30%" r="80%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.16" />
            <stop offset="45%" stopColor="#ffffff" stopOpacity="0.02" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.25" />
          </radialGradient>
          <linearGradient id="cd-rainbow" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#7E9DD8" stopOpacity="0" />
            <stop offset="48%" stopColor="#E9C6C3" stopOpacity="0.16" />
            <stop offset="52%" stopColor="#D8A93C" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#7E9DD8" stopOpacity="0" />
          </linearGradient>
          <path id="cd-rim" d="M200,200 m-176,0 a176,176 0 1,1 352,0 a176,176 0 1,1 -352,0" />
        </defs>

        <g mask="url(#cd-hole)">
          <circle cx="200" cy="200" r="198" fill="#1E2840" />
          <circle cx="200" cy="200" r="198" fill="url(#cd-sheen)" />
          <circle cx="200" cy="200" r="198" fill="url(#cd-rainbow)" />
          {[190, 160, 130, 100].map((r) => (
            <circle key={r} cx="200" cy="200" r={r} fill="none" stroke="#ffffff" strokeOpacity="0.035" />
          ))}
          {/* clear plastic hub */}
          <circle cx="200" cy="200" r="58" fill="#2A3554" />
          <circle cx="200" cy="200" r="46" fill="#C9D0DE" fillOpacity="0.28" />
          <circle cx="200" cy="200" r="46" fill="none" stroke="#ffffff" strokeOpacity="0.3" />
          <circle cx="200" cy="200" r="27" fill="none" stroke="#ffffff" strokeOpacity="0.35" />
        </g>
        <circle cx="200" cy="200" r="197" fill="none" stroke="#ffffff" strokeOpacity="0.12" strokeWidth="2" />

        <text className="font-type" fontSize="10" letterSpacing="1.5" fill="#F3ECDD" fillOpacity="0.55">
          <textPath href="#cd-rim">{rim + rim}</textPath>
        </text>

        <text x="200" y="76" textAnchor="middle" className="font-type" fontSize="15" fill="#F3ECDD" fillOpacity="0.85">
          {topLine}
        </text>
        <text x="200" y="128" textAnchor="middle" className="font-condensed" fontWeight="700" fontSize="58" letterSpacing="3" fill="#F3ECDD">
          {first}
        </text>
        <text x="200" y="318" textAnchor="middle" className="font-condensed" fontWeight="700" fontSize="58" letterSpacing="3" fill="#F3ECDD">
          {last}
        </text>
        <text x="200" y="346" textAnchor="middle" className="font-type" fontSize="10" letterSpacing="2" fill="#F3ECDD" fillOpacity="0.6">
          SIDE A · SIDE B
        </text>
        {/* tiny red star, from the collage */}
        <polygon points={starPoints(306, 200, 16, 6, 7, 0.4)} fill="#9C1C1C" opacity="0.9" />
      </svg>
    </button>
  );
}
