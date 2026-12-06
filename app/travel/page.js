import Link from "next/link";
import Globe from "@/app/components/travel/Globe";
import { starPoints } from "@/app/components/shapes";
import { getPosts, formatDate } from "@/lib/posts";

export const metadata = { title: "postcards — ruslana korolov" };

/** The back of a postcard, used when a trip has no cover photo. */
function PostcardBack({ t }) {
  return (
    <div className="relative grid aspect-[3/2] grid-cols-[1.3fr_1fr] gap-4 bg-[#F8F3E8] p-5">
      <div className="flex flex-col justify-end border-r border-ink/20 pr-4">
        <p className="font-display text-5xl italic leading-none">{t.city ?? t.title}</p>
        {t.excerpt && <p className="mt-3 text-sm italic leading-snug text-ink-soft">{t.excerpt}</p>}
      </div>
      <div className="flex flex-col">
        {/* stamp */}
        <div className="ml-auto grid h-16 w-14 place-items-center border-2 border-dashed border-lacquer/70 p-1">
          <svg viewBox="0 0 40 40" className="h-full w-full" aria-hidden="true">
            <polygon points={starPoints(20, 20, 16, 6, 7, 0.35)} fill="#9C1C1C" />
          </svg>
        </div>
        <div className="mt-auto space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="border-b border-ink/25" style={{ height: 14 }} />
          ))}
        </div>
      </div>
      {/* postmark */}
      <p className="absolute right-20 top-6 rotate-[-12deg] rounded-full border border-ink/40 px-3 py-2 font-type text-[10px] uppercase text-ink/60">
        {t.country ?? ""} · {t.date?.slice(0, 7)}
      </p>
    </div>
  );
}

export default function Travel() {
  const trips = getPosts("travel");
  // one star per city; it links to the most recent trip there
  const seen = new Set();
  const pins = trips
    .filter((t) => Number.isFinite(+t.lat) && Number.isFinite(+t.lng))
    .filter((t) => {
      const key = `${t.city}|${t.country}`.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .map((t) => ({ slug: t.slug, city: t.city ?? t.title, country: t.country ?? "", lat: +t.lat, lng: +t.lng }));

  return (
    <main className="mx-auto max-w-6xl px-4 pb-24 pt-28 sm:px-6">
      <header className="relative overflow-hidden bg-ink px-6 py-20 text-center text-paper sm:px-12">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/jazz.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-80" />
        <div className="absolute inset-0 bg-ink/45" />
        <div className="relative">
          <p className="font-type text-xs uppercase tracking-[0.3em] text-paper/70">side b · 05</p>
          <h1 className="mt-4 font-display text-6xl italic sm:text-8xl">postcards</h1>
          <p className="mt-4 font-type text-sm text-paper/80">wish you were here.</p>
        </div>
      </header>

      <section className="mt-20 grid items-center gap-12 md:grid-cols-[1fr_1.2fr]" aria-labelledby="where">
        <div>
          <p className="font-type text-xs uppercase tracking-[0.25em] text-lacquer">the atlas</p>
          <h2 id="where" className="mt-2 font-display text-5xl italic leading-none">where i&apos;ve been.</h2>
          <p className="mt-4 max-w-sm leading-relaxed text-ink-soft">
            Every red star is a city with a postcard. Click one to see the places I&apos;d send you to.
          </p>
          <p className="mt-6 font-type text-sm">
            {pins.length} {pins.length === 1 ? "city" : "cities"} so far
          </p>
        </div>
        <Globe pins={pins} />
      </section>

      {trips.length ? (
        <div className="mt-24 grid gap-12 sm:grid-cols-2">
          {trips.map((t, i) => (
            <Link key={t.slug} href={`/travel/${t.slug}`} className={`group block ${i % 2 ? "sm:mt-16" : ""}`}>
              <div className={`bg-white p-3 pb-4 shadow-[0_12px_30px_rgba(27,23,20,0.2)] transition-transform duration-500 group-hover:rotate-0 ${i % 2 ? "rotate-1" : "-rotate-1"}`}>
                {t.cover ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={t.cover} alt={t.title} className="aspect-[3/2] w-full object-cover" />
                ) : (
                  <PostcardBack t={t} />
                )}
                <div className="mt-4 flex items-baseline justify-between gap-4 px-1">
                  <h3 className="font-display text-3xl italic">{t.title}</h3>
                  <span className="shrink-0 font-type text-xs text-lacquer">{t.location}</span>
                </div>
                <p className="mt-1 px-1 font-type text-xs text-ink-soft">
                  {formatDate(t.date)}
                  {t.places.length > 0 && ` · ${t.places.length} pins`}
                </p>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <p className="mt-20 text-center font-type text-sm text-ink-soft">the first postcards are on their way.</p>
      )}
    </main>
  );
}
