"use client";

import { useEffect, useState } from "react";

function ago(iso) {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 60) return `${Math.max(1, mins)} min ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs} hr${hrs > 1 ? "s" : ""} ago`;
  const days = Math.round(hrs / 24);
  return `${days} day${days > 1 ? "s" : ""} ago`;
}

/** A little spinning record showing what I'm listening to on Spotify. */
export default function NowPlaying({ className = "" }) {
  const [state, setState] = useState({ loading: true });

  useEffect(() => {
    let alive = true;
    const load = async () => {
      if (document.visibilityState === "hidden") return;
      try {
        const res = await fetch("/api/now-playing");
        const data = await res.json();
        if (alive) setState(data);
      } catch {
        if (alive) setState({ configured: true, track: null });
      }
    };
    load();
    const id = setInterval(load, 45000);
    document.addEventListener("visibilitychange", load);
    return () => {
      alive = false;
      clearInterval(id);
      document.removeEventListener("visibilitychange", load);
    };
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

  return (
    <a
      href={t.url ?? undefined}
      target="_blank"
      rel="noopener noreferrer"
      className={`group flex items-center gap-4 ${className}`}
      aria-label={`${t.playing ? "now spinning" : "last spun"}: ${t.title} by ${t.artist}`}
    >
      {/* a tiny record with the album art as its label */}
      <span className={`relative grid h-14 w-14 shrink-0 place-items-center rounded-full bg-ink shadow-md ${t.playing ? "cd-spin" : ""}`} style={{ animationDuration: "4s" }}>
        <span className="absolute inset-1 rounded-full border border-white/10" />
        <span className="absolute inset-2.5 rounded-full border border-white/5" />
        {t.art && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={t.art} alt="" className="h-7 w-7 rounded-full object-cover" />
        )}
        <span className="absolute h-1.5 w-1.5 rounded-full bg-paper" />
      </span>
      <span className="min-w-0">
        <span className="flex items-center gap-2 font-type text-[11px] uppercase tracking-[0.2em] text-lacquer">
          {t.playing && <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-lacquer" />}
          {t.playing ? "now spinning" : `last spun · ${t.playedAt ? ago(t.playedAt) : "recently"}`}
        </span>
        <span className="block truncate font-display text-xl italic group-hover:underline">{t.title}</span>
        <span className="block truncate text-sm text-ink-soft">{t.artist}</span>
      </span>
    </a>
  );
}
