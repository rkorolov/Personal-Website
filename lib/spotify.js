// Spotify "now playing" (falls back to the most recently played track).
// Needs SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET, SPOTIFY_REFRESH_TOKEN — see README.

const TOKEN_URL = "https://accounts.spotify.com/api/token";
const API = "https://api.spotify.com/v1/me/player";

export function spotifyConfigured() {
  return Boolean(process.env.SPOTIFY_CLIENT_ID && process.env.SPOTIFY_CLIENT_SECRET && process.env.SPOTIFY_REFRESH_TOKEN);
}

async function getAccessToken() {
  const basic = Buffer.from(`${process.env.SPOTIFY_CLIENT_ID}:${process.env.SPOTIFY_CLIENT_SECRET}`).toString("base64");
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { Authorization: `Basic ${basic}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: process.env.SPOTIFY_REFRESH_TOKEN }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`spotify token: ${res.status}`);
  return (await res.json()).access_token;
}

function shapeTrack(track) {
  const images = track.album?.images ?? [];
  // images come largest-first; pick a small one that's still crisp
  const art = (images.find((i) => i.width && i.width <= 300) ?? images[images.length - 1] ?? images[0])?.url ?? null;
  return {
    id: track.id ?? null, // used for the embedded player
    title: track.name,
    artist: track.artists?.map((a) => a.name).join(", ") ?? "",
    album: track.album?.name ?? "",
    art,
    url: track.external_urls?.spotify ?? null,
  };
}

/** @returns {Promise<null | {playing: boolean, title, artist, album, art, url, playedAt?: string}>} */
export async function getNowPlaying() {
  const token = await getAccessToken();
  const headers = { Authorization: `Bearer ${token}` };

  const now = await fetch(`${API}/currently-playing`, { headers, cache: "no-store" });
  if (now.status === 200) {
    const j = await now.json();
    if (j?.item && j.currently_playing_type === "track" && j.is_playing) {
      return { playing: true, ...shapeTrack(j.item) };
    }
  }

  const recent = await fetch(`${API}/recently-played?limit=1`, { headers, cache: "no-store" });
  if (recent.ok) {
    const item = (await recent.json())?.items?.[0];
    if (item?.track) return { playing: false, playedAt: item.played_at, ...shapeTrack(item.track) };
  }
  return null;
}
