"use client";

import { useEffect, useState } from "react";

// One shared poller for /api/now-playing, so every widget on the page reuses the same answer.
let state = { loading: true };
const listeners = new Set();
let timer = null;

async function load() {
  if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
  try {
    const res = await fetch("/api/now-playing");
    state = await res.json();
  } catch {
    state = { configured: true, track: null };
  }
  listeners.forEach((fn) => fn(state));
}

function start() {
  if (timer) return;
  load();
  timer = setInterval(load, 45000);
  document.addEventListener("visibilitychange", load);
}

function stop() {
  clearInterval(timer);
  timer = null;
  document.removeEventListener("visibilitychange", load);
}

export function useNowPlaying() {
  const [s, setS] = useState(state);
  useEffect(() => {
    listeners.add(setS);
    if (listeners.size === 1) start();
    else setS(state);
    return () => {
      listeners.delete(setS);
      if (listeners.size === 0) stop();
    };
  }, []);
  return s;
}

// Site-wide music events:
//   PLAY_EVENT      → ask the dock to play my latest track (detail: { toggle?: boolean })
//   PLAYBACK_EVENT  → the dock reports whether a visitor is listening (detail: { playing })
export const PLAY_EVENT = "site:play-latest";
export const PLAYBACK_EVENT = "site:playback";
export const requestPlay = (toggle = true) => window.dispatchEvent(new CustomEvent(PLAY_EVENT, { detail: { toggle } }));
