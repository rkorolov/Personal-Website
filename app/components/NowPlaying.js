"use client";

import { useEffect, useState } from "react";
import { useNowPlaying, PLAYBACK_EVENT, requestPlay } from "./music/useNowPlaying";

function ago(iso) {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 60) return `${Math.max(1, mins)} min ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs} hr${hrs > 1 ? "s" : ""} ago`;
  const days = Math.round(hrs / 24);
  return `${days} day${days > 1 ? "s" : ""} ago`;
}

/** "now spinning" on the contents card: click the record to play it (through the music dock). */
export default function NowPlaying({ className = "" }) {
  const state = useNowPlaying();
  const [visitorPlaying, setVisitorPlaying] = useState(false);

  useEffect(() => {
    const on = (e) => setVisitorPlaying(Boolean(e.detail?.playing));
    window.addEventListener(PLAYBACK_EVENT, on);
    return () => window.removeEventListener(PLAYBACK_EVENT, on);
  }, []);

  if (state.loading) return <div className={`h-14 ${className}`} aria-hidden="true" />;

  if (!state.configured) {
    // only nudge myself in local dev; visitors never see this
    if (process.env.NODE_ENV !== "development") return null;
    return (
      <p className={`border border-dashed border-ink/30 p-3 font-type text-xs text-ink-soft ${className}`}>
        spotify not connected yet: see README → integrations
      </p>
    );
  }

  const t = state.track;
  if (!t) return null;
  const spinning = visitorPlaying || t.playing;

  return (
    <div className={`flex items-center gap-4 ${className}`}>
      {/* a tiny record with the album art as its label: click to play */}
      <button
        type="button"
        onClick={() => t.id && requestPlay()}
        disabled={!t.id}
        aria-label={visitorPlaying ? `pause ${t.title}` : `play ${t.title} by ${t.artist}`}
        className="relative grid h-14 w-14 shrink-0 place-items-center rounded-full bg-ink shadow-md transition-transform hover:scale-105"
      >
        <span className={`absolute inset-0 grid place-items-center rounded-full ${spinning ? "cd-spin" : ""}`} style={{ animationDuration: "4s" }}>
          <span className="absolute inset-1 rounded-full border border-white/10" />
          <span className="absolute inset-2.5 rounded-full border border-white/5" />
          {t.art && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={t.art} alt="" className="h-7 w-7 rounded-full object-cover" />
          )}
          <span className="absolute h-1.5 w-1.5 rounded-full bg-paper" />
        </span>
        <span className="absolute -right-0.5 -top-0.5 grid h-5 w-5 place-items-center rounded-full bg-lacquer text-[9px] text-paper">
          {visitorPlaying ? "❚❚" : "▶"}
        </span>
      </button>
      <span className="min-w-0">
        <span className="flex items-center gap-2 font-type text-[11px] uppercase tracking-[0.2em] text-lacquer">
          {t.playing && <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-lacquer" />}
          {t.playing ? "now spinning" : `last spun · ${t.playedAt ? ago(t.playedAt) : "recently"}`}
        </span>
        <a href={t.url ?? undefined} target="_blank" rel="noopener noreferrer" className="block truncate font-display text-xl italic hover:underline">
          {t.title}
        </a>
        <span className="block truncate text-sm text-ink-soft">{t.artist}</span>
      </span>
    </div>
  );
}
