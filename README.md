# ruslana korolov — personal site

Next.js 14 (app router) + Tailwind. Run it with:

```bash
npm install
npm run dev   # http://localhost:3000
```

## Where things live

| what | where |
| --- | --- |
| about / work / projects / orgs | `content/site.js` |
| painting posts | `content/paintings/*.mdx` (copy `_template.mdx`) |
| travel posts | `content/travel/*.mdx` (copy `_template.mdx`) |
| images | `public/images/…` |
| upcoming races (bibs in "out running") | `content/races.js`; past races hide themselves |
| galloping horses | `public/images/horses/*.png` + `app/components/HorseGallop.js` |

Posts whose filename starts with `_`, or that have `draft: true`, are not published.
Inside a post you can use `<Figure src="…" caption="…" />` and wrap several in `<Gallery>…</Gallery>`.

## Travel posts (globe + city maps)

Each file in `content/travel/` is one trip. Give it `city`, `country`, `lat`, `lng` and it
gets a red star on the globe at `/travel`. Its page opens with a map of the city where every
entry in `places:` is a numbered pin with a blurb (see `content/travel/paris.mdx`).

In the post, `<Place id="louvre">the Louvre</Place>` (or just `<Place id="louvre" />`)
renders an inline reference. Clicking it flies the map to that pin.

To get coordinates, right-click a spot in Google Maps and click the "lat, lng" numbers to
copy them. Map tiles come from [OpenFreeMap](https://openfreemap.org), which is free and
needs no key.

## Integrations

Both are optional. Each one stays hidden on the live site until its three environment
variables are set. Locally, a dashed placeholder reminds you it isn't connected.

Put the keys in `.env.local` (git-ignored; see `.env.example`), and add the same keys to
the Vercel project (Settings → Environment Variables) for the live site.

### Spotify (now spinning)

1. Go to <https://developer.spotify.com/dashboard> → **Create app**.
   - Redirect URI: `http://127.0.0.1:8888/callback`
   - API: **Web API**
2. Copy the app's Client ID and Client Secret into `.env.local` as
   `SPOTIFY_CLIENT_ID` / `SPOTIFY_CLIENT_SECRET`.
3. Run `node scripts/get-refresh-token.mjs spotify`, open the link it prints, approve,
   and paste the `SPOTIFY_REFRESH_TOKEN=…` line it gives you into `.env.local`.
4. Restart `npm run dev`.

It only asks for `user-read-currently-playing` and `user-read-recently-played`.

### Strava (out running)

1. Go to <https://www.strava.com/settings/api> and create an app.
   - Authorization Callback Domain: `127.0.0.1`
2. Copy the Client ID and Client Secret into `.env.local` as
   `STRAVA_CLIENT_ID` / `STRAVA_CLIENT_SECRET`.
3. Run `node scripts/get-refresh-token.mjs strava`, approve, and paste the
   `STRAVA_REFRESH_TOKEN=…` line into `.env.local`.
4. Restart `npm run dev`.

Privacy: it uses the `activity:read` scope, so activities set to **Only You** never appear.
Year-to-date and all-time totals only count activities visible to **Everyone**. Run names,
dates, distance, time and pace are shown; maps and routes are never fetched. Data refreshes
at most once an hour.
