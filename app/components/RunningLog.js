import { stravaConfigured } from "@/lib/strava";

function shortDate(iso) {
  return new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" }).toLowerCase();
}

function longDate(iso) {
  return new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", { weekday: "short", month: "long", day: "numeric", year: "numeric" }).toLowerCase();
}

// "today" in Seattle time, so a race stays up through its own race day
function todayISO() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "America/Los_Angeles" });
}

/** Races from content/races.js that haven't happened yet, soonest first, with a countdown. */
export function upcomingRaces(races) {
  const today = todayISO();
  return races
    .filter((r) => r?.name && /^\d{4}-\d{2}-\d{2}$/.test(r.date ?? "") && r.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((r) => ({ ...r, daysOut: Math.round((Date.parse(r.date) - Date.parse(today)) / 86400000) }));
}

function RaceBib({ race }) {
  const countdown = race.daysOut === 0 ? "today!" : race.daysOut === 1 ? "tomorrow" : "days to go";
  const Wrapper = race.url ? "a" : "div";
  return (
    <Wrapper
      {...(race.url ? { href: race.url, target: "_blank", rel: "noopener noreferrer" } : {})}
      className="group relative block bg-white text-ink shadow-[0_10px_24px_rgba(27,23,20,0.18)] transition-transform duration-300 odd:-rotate-1 even:rotate-1 hover:rotate-0"
    >
      {/* safety-pin holes */}
      {["left-3 top-3", "right-3 top-3", "left-3 bottom-3", "right-3 bottom-3"].map((pos) => (
        <span key={pos} className={`absolute ${pos} h-2.5 w-2.5 rounded-full border border-ink/30 bg-paper`} />
      ))}
      <div className="bg-lacquer px-8 py-2 text-center font-type text-[11px] uppercase tracking-[0.2em] text-paper">
        <span className="line-clamp-1">{race.name}</span>
      </div>
      <div className="px-8 pb-6 pt-4 text-center">
        <p className="font-condensed text-6xl font-bold leading-none tracking-wide">{race.daysOut > 1 ? race.daysOut : race.bib ?? "★"}</p>
        <p className="mt-1 font-type text-[11px] uppercase tracking-[0.2em] text-ink-soft">{countdown}</p>
        <div className="mt-4 border-t border-dashed border-ink/25 pt-3 font-type text-xs leading-relaxed">
          <p>{longDate(race.date)}{race.time ? ` · ${race.time}` : ""}</p>
          {(race.distance || race.city) && <p className="text-ink-soft">{[race.distance, race.city].filter(Boolean).join(" · ")}</p>}
          {race.goal && <p className="mt-1 text-lacquer">goal: {race.goal}</p>}
          {race.bib && race.daysOut > 1 && <p className="mt-1 text-ink-soft">bib #{race.bib}</p>}
        </div>
        {race.url && <p className="mt-3 font-type text-[11px] text-ink-soft group-hover:text-lacquer">race page ↗</p>}
      </div>
    </Wrapper>
  );
}

/** "out running": Strava stats + training log, and upcoming races as bibs. */
export default function RunningLog({ data, races = [] }) {
  if (!data && races.length === 0) {
    if (process.env.NODE_ENV !== "development") return null;
    return (
      <section id="running" className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
        <p className="border border-dashed border-ink/30 p-4 font-type text-xs text-ink-soft">
          {stravaConfigured() ? "strava is configured but the request failed: check the server log" : "strava not connected yet: see README → integrations"}
        </p>
      </section>
    );
  }

  return (
    <section id="running" className="mx-auto max-w-6xl scroll-mt-20 px-4 pb-24 sm:px-6">
      <header className="mb-10">
        <p className="font-type text-xs uppercase tracking-[0.25em] text-lacquer">06 — running</p>
        <h2 className="mt-2 font-display text-5xl italic leading-none sm:text-6xl">out running.</h2>
      </header>

      {data && (
        <div className="grid gap-10 md:grid-cols-[minmax(0,300px)_1fr]">
          <div className="relative bg-lacquer p-7 text-paper shadow-[0_12px_30px_rgba(27,23,20,0.2)]">
            <p className="font-type text-xs uppercase tracking-[0.25em] text-paper/70">this year</p>
            <p className="mt-2 font-display text-7xl leading-none [font-variant-numeric:lining-nums]">{data.ytd.miles}</p>
            <p className="mt-2 font-type text-sm">miles · {data.ytd.runs} runs</p>
            <p className="mt-6 border-t border-paper/25 pt-4 font-type text-xs text-paper/80">
              all time: {data.allTime.miles} mi · {data.allTime.runs} runs
            </p>
            <a href={data.profileUrl} target="_blank" rel="noopener noreferrer" className="ink-link mt-4 inline-block font-type text-xs">
              check me out on strava ↗
            </a>
          </div>

          <div>
            <p className="font-type text-xs uppercase tracking-[0.25em] text-ink-soft">training log</p>
            <ul className="mt-3 divide-y divide-dashed divide-ink/25 border-y border-ink/25 font-type text-sm">
              {data.runs.map((r) => (
                <li key={r.id} className="grid grid-cols-[4.5rem_1fr_auto] items-baseline gap-3 py-3 sm:grid-cols-[5rem_1fr_5rem_5rem_5rem]">
                  <span className="text-ink-soft">{shortDate(r.date)}</span>
                  <span className="truncate">{r.name}</span>
                  <span className="text-right">{r.miles} mi</span>
                  <span className="hidden text-right text-ink-soft sm:block">{r.time}</span>
                  <span className="hidden text-right text-ink-soft sm:block">{r.pace ? `${r.pace}/mi` : ""}</span>
                </li>
              ))}
              {data.runs.length === 0 && <li className="py-3 text-ink-soft">no runs logged yet. lacing up.</li>}
            </ul>
          </div>
        </div>
      )}

      {races.length > 0 && (
        <div className={data ? "mt-16" : ""}>
          <p className="font-type text-xs uppercase tracking-[0.25em] text-ink-soft">upcoming races</p>
          <div className="mt-5 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {races.map((r) => (
              <RaceBib key={`${r.name}-${r.date}`} race={r} />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
