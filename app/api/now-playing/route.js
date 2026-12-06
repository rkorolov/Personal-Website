import { NextResponse } from "next/server";
import { getNowPlaying, spotifyConfigured } from "@/lib/spotify";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!spotifyConfigured()) return NextResponse.json({ configured: false });
  try {
    const track = await getNowPlaying();
    return NextResponse.json(
      { configured: true, track },
      // let the CDN share one answer for 30s so visitors don't each hit Spotify
      { headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60" } }
    );
  } catch (err) {
    console.error("[now-playing]", err.message);
    return NextResponse.json({ configured: true, track: null });
  }
}
