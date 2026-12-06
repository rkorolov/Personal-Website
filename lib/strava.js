// Strava running log. Needs STRAVA_CLIENT_ID, STRAVA_CLIENT_SECRET, STRAVA_REFRESH_TOKEN — see README.
// Privacy: only uses the `activity:read` scope, so "Only You" activities are never returned,
// and we never fetch or render maps/routes (start points can reveal where you live).

const API = "https://www.strava.com/api/v3";
const HOUR = 3600;
const RUN_TYPES = new Set(["Run", "TrailRun", "VirtualRun"]);
const METERS_PER_MILE = 1609.344;

export function stravaConfigured() {
  return Boolean(process.env.STRAVA_CLIENT_ID && process.env.STRAVA_CLIENT_SECRET && process.env.STRAVA_REFRESH_TOKEN);
}

async function getAccessToken() {
  const res = await fetch("https://www.strava.com/oauth/token", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id: process.env.STRAVA_CLIENT_ID,
      client_secret: process.env.STRAVA_CLIENT_SECRET,
      grant_type: "refresh_token",
      refresh_token: process.env.STRAVA_REFRESH_TOKEN,
    }),
    // access tokens live 6h; reuse one for an hour to stay well under Strava's rate limits
    next: { revalidate: HOUR },
  });
  if (!res.ok) throw new Error(`strava token: ${res.status}`);
  return (await res.json()).access_token;
}

async function get(path, token) {
  const res = await fetch(`${API}${path}`, { headers: { Authorization: `Bearer ${token}` }, next: { revalidate: HOUR } });
  if (!res.ok) throw new Error(`strava ${path}: ${res.status}`);
  return res.json();
}

const miles = (m) => m / METERS_PER_MILE;

function pace(meters, seconds) {
  if (!meters) return null;
  const secPerMile = Math.round(seconds / miles(meters));
  return `${Math.floor(secPerMile / 60)}:${String(secPerMile % 60).padStart(2, "0")}`;
}

function duration(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return h ? `${h}h ${m}m` : `${m}m`;
}

/** Returns null if not configured or if Strava is unreachable. */
export async function getRunning() {
  if (!stravaConfigured()) return null;
  try {
    const token = await getAccessToken();
    const athlete = await get("/athlete", token);
    const [stats, activities] = await Promise.all([
      get(`/athletes/${athlete.id}/stats`, token),
      get("/athlete/activities?per_page=30", token),
    ]);

    const runs = activities
      .filter((a) => RUN_TYPES.has(a.sport_type ?? a.type))
      .slice(0, 5)
      .map((a) => ({
        id: a.id,
        name: a.name,
        date: a.start_date_local?.slice(0, 10),
        miles: miles(a.distance).toFixed(2),
        time: duration(a.moving_time),
        pace: pace(a.distance, a.moving_time),
      }));

    return {
      profileUrl: `https://www.strava.com/athletes/${athlete.id}`,
      ytd: { miles: Math.round(miles(stats.ytd_run_totals.distance)), runs: stats.ytd_run_totals.count },
      allTime: { miles: Math.round(miles(stats.all_run_totals.distance)), runs: stats.all_run_totals.count },
      runs,
    };
  } catch (err) {
    console.error("[strava]", err.message);
    return null;
  }
}
