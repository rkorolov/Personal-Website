"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useNowPlaying, PLAY_EVENT, PLAYBACK_EVENT } from "./useNowPlaying";

// Spotify's iFrame API: the official way to play a track on a website.
// Visitors logged in to Spotify hear the full song; everyone else hears a 30s preview.
let apiPromise = null;
function loadSpotifyApi() {
  if (apiPromise) return apiPromise;
  apiPromise = new Promise((resolve, reject) => {
    window.onSpotifyIframeApiReady = (api) => resolve(api);
    const s = document.createElement("script");
    s.src = "https://open.spotify.com/embed/iframe-api/v1";
    s.async = true;
    s.onerror = () => {
      apiPromise = null;
      reject(new Error("spotify embed failed to load"));
    };
    document.body.appendChild(s);
  });
  return apiPromise;
}

function ago(iso) {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 60) return `${Math.max(1, mins)}m ago`;
  const hrs = Math.round(mins / 60);
  return hrs < 24 ? `${hrs}h ago` : `${Math.round(hrs / 24)}d ago`;
}

/** Floating "now spinning" pill (bottom-left, every page). Click the record to play my latest track. */
export default function MusicDock() {
  const pathname = usePathname();
  const np = useNowPlaying();
  const track = np.track?.id ? np.track : null;

  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const holderRef = useRef(null);
  const controllerRef = useRef(null);
  const loadedIdRef = useRef(null);

  const report = (p) => window.dispatchEvent(new CustomEvent(PLAYBACK_EVENT, { detail: { playing: p } }));

  const play = useCallback(async () => {
    if (!track) return;
    setOpen(true);
    setFailed(false);
    try {
      const api = await loadSpotifyApi();
      const uri = `spotify:track:${track.id}`;
      if (controllerRef.current) {
        if (loadedIdRef.current !== track.id) {
          controllerRef.current.loadUri(uri);
          loadedIdRef.current = track.id;
        }
        controllerRef.current.play();
        return;
      }
      if (!holderRef.current) return;
      const el = document.createElement("div");
      holderRef.current.replaceChildren(el);
      api.createController(el, { uri, width: "100%", height: 80 }, (ctrl) => {
        controllerRef.current = ctrl;
        loadedIdRef.current = track.id;
        ctrl.addListener("ready", () => ctrl.play());
        ctrl.addListener("playback_update", (e) => {
          const p = !e.data.isPaused && !e.data.isBuffering;
          setPlaying(p);
          report(p);
        });
      });
    } catch (err) {
      console.warn("[music]", err.message);
      setFailed(true);
    }
  }, [track]);

  const pause = useCallback(() => {
    controllerRef.current?.pause();
    setPlaying(false);
    report(false);
  }, []);

  // the record on the contents card (and the CD, if it comes back) ask us to play
  useEffect(() => {
    const on = (e) => (playing && e.detail?.toggle ? pause() : play());
    window.addEventListener(PLAY_EVENT, on);
    return () => window.removeEventListener(PLAY_EVENT, on);
  }, [play, pause, playing]);

  if (pathname?.startsWith("/studio") || !track) return null;

  return (
    <div className="fixed bottom-4 left-4 z-40 w-[min(340px,calc(100vw-2rem))] font-type">
      {/* the embed stays mounted once created so music keeps playing when the panel is folded */}
      <div
        className={`mb-2 overflow-hidden bg-paper shadow-[0_10px_30px_rgba(27,23,20,0.25)] transition-all duration-300 ${
          open ? "max-h-48 p-2 opacity-100" : "pointer-events-none max-h-0 p-0 opacity-0"
        }`}
        aria-hidden={!open}
      >
        <div ref={holderRef} className="min-h-[80px] overflow-hidden rounded-xl bg-ink/5" />
        <div className="mt-1.5 flex items-center justify-between px-1 text-[11px] text-ink-soft">
          <span>{failed ? "couldn't load the player" : "full song if you're logged in to spotify"}</span>
          <button type="button" onClick={() => setOpen(false)} className="ink-link" aria-label="fold player">
            fold ▾
          </button>
        </div>
      </div>

      <div className="flex items-center gap-3 rounded-full bg-paper/95 py-1.5 pl-1.5 pr-4 shadow-[0_6px_20px_rgba(27,23,20,0.22)] backdrop-blur-sm">
        <button
          type="button"
          onClick={() => (playing ? pause() : play())}
          aria-label={playing ? `pause ${track.title}` : `play ${track.title} by ${track.artist}`}
          className="group relative grid h-11 w-11 shrink-0 place-items-center rounded-full bg-ink"
        >
          <span className={`absolute inset-0 grid place-items-center rounded-full ${playing ? "cd-spin" : ""}`} style={{ animationDuration: "3s" }}>
            <span className="absolute inset-1 rounded-full border border-white/10" />
            {track.art && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={track.art} alt="" className="h-5 w-5 rounded-full object-cover" />
            )}
            <span className="absolute h-1 w-1 rounded-full bg-paper" />
          </span>
          <span className="absolute -right-0.5 -top-0.5 grid h-4 w-4 place-items-center rounded-full bg-lacquer text-[8px] text-paper">
            {playing ? "❚❚" : "▶"}
          </span>
        </button>
        <button type="button" onClick={() => setOpen((o) => !o)} className="min-w-0 text-left" aria-expanded={open}>
          <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-lacquer">
            {np.track.playing && <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-lacquer" />}
            {np.track.playing ? "now spinning" : `last spun · ${np.track.playedAt ? ago(np.track.playedAt) : "lately"}`}
          </span>
          <span className="block truncate text-xs text-ink">
            {track.title} <span className="text-ink-soft">— {track.artist}</span>
          </span>
        </button>
      </div>
    </div>
  );
}
