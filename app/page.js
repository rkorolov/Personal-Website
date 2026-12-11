import Image from "next/image";
import Link from "next/link";
import HorseGallop from "./components/HorseGallop";
import SwanDivider from "./components/SwanDivider";
import { InkFilterDefs } from "./components/InkFilter";
import { profile, experience, projects, organizations, cover } from "@/content/site";
import CoverHero, { issueDateLabel } from "./components/CoverHero";
import NowPlaying from "./components/NowPlaying";
import RunningLog, { upcomingRaces } from "./components/RunningLog";
import { races as allRaces } from "@/content/races";
import { getPosts } from "@/lib/posts";
import { getRunning } from "@/lib/strava";

// re-render at most hourly so new posts / Strava runs show up without a redeploy
export const revalidate = 3600;

// the little table of contents near the top, which doubles as navigation
const contents = [
  { title: "hey stranger", href: "#about", group: "work" },
  { title: "the day job", href: "#work", group: "work" },
  { title: "things i built", href: "#projects", group: "work" },
  { title: "museum of everything i've loved", href: "/paintings", group: "the rest" },
  { title: "postcards", href: "/travel", group: "the rest" },
  { title: "out running", href: "#running", group: "the rest", needs: "strava" },
];

function SectionTitle({ kicker, children }) {
  return (
    <header className="mb-10">
      <p className="font-type text-xs uppercase tracking-[0.25em] text-lacquer">{kicker}</p>
      <h2 className="mt-2 font-display text-5xl italic leading-none sm:text-6xl">{children}</h2>
    </header>
  );
}

export default async function Home() {
  const allPaintings = getPosts("paintings");
  const paintings = allPaintings.slice(0, 3);
  // today's cover: rotate daily through the chosen paintings
  const covers = cover.paintings.map((slug) => allPaintings.find((p) => p.slug === slug)).filter((p) => p?.cover);
  const dayNumber = Math.floor(Date.now() / 86400000);
  const coverPainting = covers[dayNumber % covers.length] ?? allPaintings.find((p) => p.cover);
  const trips = getPosts("travel").slice(0, 3);
  const running = await getRunning(); // cached for an hour; null if not connected or failing
  const races = upcomingRaces(allRaces);
  const items = contents.filter((t) => t.needs !== "strava" || running || races.length > 0);

  return (
    <main>
      <InkFilterDefs />

      {/* ───────── title: a magazine cover, with one of my paintings as cover art ───────── */}
      <CoverHero painting={coverPainting} issueDate={cover.issueDate ?? issueDateLabel()} corner={cover.corner} />

      {/* ───────── contents: doubles as navigation ───────── */}
      <section className="px-4 pb-6 pt-16 sm:px-6">
        <div className="relative mx-auto max-w-3xl">
        {/* (the CD, app/components/CDTitle.js, is parked until it finds a new home) */}
        <div className="relative z-10 grid rotate-[-0.6deg] gap-8 bg-[#F8F3E8] px-7 py-9 shadow-[0_12px_40px_rgba(27,23,20,0.18)] sm:grid-cols-[1fr_1.15fr] sm:px-10">
          <span className="tape -top-3 left-10 -rotate-6" />
          <span className="tape -top-3 right-10 rotate-6" />
          <div>
            <h1 className=" font-display text-4xl italic leading-tight">
              engineer by day,
              <br />
              painter by night.
            </h1>
          </div>
          <ol className="space-y-2 font-type text-sm">
            {items.map((t, i) => (
              <li key={t.href}>
                {t.group !== items[i - 1]?.group && (
                  <p className={`mb-2 text-[11px] uppercase tracking-[0.3em] text-lacquer ${i ? "mt-4" : ""}`}>{t.group}</p>
                )}
                <Link href={t.href} className="group flex items-baseline gap-2">
                  <span className="ink-link group-hover:text-lacquer">{t.title}</span>
                  <span className="text-lacquer opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ol>
          <NowPlaying className="border-t border-dashed border-ink/25 pt-5 sm:col-span-2" />
        </div>
        </div>
      </section>

      {/* ───────── the herd ───────── */}
      <HorseGallop />

      {/* ───────── 01 about ───────── */}
      <section id="about" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-24 sm:px-6">
        <div className="grid items-center gap-14 md:grid-cols-[minmax(0,320px)_1fr]">
          <figure className="relative mx-auto w-64 -rotate-2 bg-white p-3 pb-12 shadow-[0_12px_30px_rgba(27,23,20,0.2)] sm:w-72">
            <span className="tape -top-3 left-1/2 -translate-x-1/2 rotate-2" />
            <Image src="/images/profile.jpg" alt={profile.name} width={600} height={600} className="aspect-square w-full object-cover" />
            <figcaption className="absolute bottom-3 left-0 right-0 text-center font-type text-sm">(that&apos;s me)</figcaption>
          </figure>
          <div>
            <SectionTitle kicker="01 — about">hey stranger.</SectionTitle>
            <p className="max-w-2xl text-xl leading-relaxed sm:text-2xl">
              I&apos;m <span className="cutout font-type text-lg">Ruslana</span>, a {profile.year} at the {profile.school} majoring in{" "}
              <a href={profile.majorLink} className="ink-link italic" target="_blank" rel="noopener noreferrer">
                {profile.major}
              </a>{" "}
              with a minor in <span className="italic">{profile.minor}</span>.
            </p>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink-soft">
              Half of this site is the engineering: work, projects, the things I build. The other half is
              everything else: my paintings, art I&apos;ve fallen for, and postcards from wherever I&apos;ve been.
            </p>
            <a href={`mailto:${profile.email}`} className="mt-6 inline-block font-type text-sm ink-link">
              {profile.email.replace("@", " [at] ")}
            </a>
          </div>
        </div>
      </section>

      {/* ───────── 02 work ───────── */}
      <section id="work" className="scroll-mt-20 border-y border-ink/15 bg-paper-deep/60">
        <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
          <SectionTitle kicker="02 — work">the day job.</SectionTitle>
          <ul className="divide-y divide-ink/15 border-y border-ink/15">
            {experience.map((e) => (
              <li key={e.role} className="grid gap-1 py-6 sm:grid-cols-[1fr_auto] sm:items-baseline">
                <div>
                  <p className="font-display text-3xl">{e.role}</p>
                  <p className="text-lg italic text-ink-soft">{e.org}</p>
                  {e.detail && (
                    <p className="mt-1 font-type text-sm">
                      {e.link ? (
                        <a href={e.link} className="ink-link" target="_blank" rel="noopener noreferrer">
                          {e.detail}
                        </a>
                      ) : (
                        e.detail
                      )}
                    </p>
                  )}
                </div>
                {e.current && <span className="w-fit bg-lacquer px-2 py-0.5 font-type text-xs text-paper">current</span>}
              </li>
            ))}
          </ul>

          <h3 className="mt-16 font-type text-xs uppercase tracking-[0.25em] text-ink-soft">organizations</h3>
          <ul className="mt-4 grid gap-3 sm:grid-cols-3">
            {organizations.map((o) => (
              <li key={o.org} className="border border-ink/20 bg-paper p-4">
                <p className="font-display text-xl">{o.org}</p>
                <p className="text-sm italic text-ink-soft">{o.role}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ───────── 03 projects ───────── */}
      <section id="projects" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-24 sm:px-6">
        <SectionTitle kicker="03 — projects">things i built.</SectionTitle>
        {projects.map((g) => (
          <div key={g.group} className="mb-14">
            <h3 className="mb-4 font-type text-xs uppercase tracking-[0.25em] text-ink-soft">{g.group}</h3>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {g.items.map((p, i) => (
                <article
                  key={p.title}
                  className={`flex flex-col border border-ink/80 bg-paper p-5 shadow-[4px_4px_0_#1B1714] transition-transform hover:-translate-y-1 ${i % 2 ? "rotate-[0.4deg]" : "-rotate-[0.4deg]"}`}
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <h4 className="font-display text-2xl font-medium">{p.title}</h4>
                    {p.when && <span className="shrink-0 font-type text-[11px] text-lacquer">{p.when}</span>}
                  </div>
                  <p className="mt-2 flex-1 leading-snug text-ink-soft">{p.descr}</p>
                  {p.link && (
                    <a href={p.link} target="_blank" rel="noopener noreferrer" className="mt-4 w-fit font-type text-sm ink-link">
                      {p.linkName} ↗
                    </a>
                  )}
                </article>
              ))}
            </div>
          </div>
        ))}
      </section>

      {/* ───────── the rest: paintings, travel, running ───────── */}
      <SwanDivider />

      <section id="the-rest" className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
        <p className="text-center font-type text-xs uppercase tracking-[0.3em] text-lacquer">the rest</p>
        <div className="mt-10 grid gap-10 md:grid-cols-2">
          <Link href="/paintings" className="group block">
            <div className="bg-rose p-8 shadow-[0_10px_30px_rgba(27,23,20,0.12)] transition-transform group-hover:-rotate-1">
              <p className="font-type text-xs text-ink-soft">04</p>
              <h2 className="mt-2 font-type text-3xl uppercase leading-snug sm:text-4xl">
                i am a museum of everything i&apos;ve loved
              </h2>
              <p className="mt-6 italic">my paintings + art i&apos;ve encountered →</p>
            </div>
            {paintings.length > 0 && (
              <ul className="mt-4 space-y-1 font-type text-sm">
                {paintings.map((p) => (
                  <li key={p.slug} className="text-ink-soft">↳ {p.title}{p.artist ? `, ${p.artist}` : ""}</li>
                ))}
              </ul>
            )}
          </Link>

          <Link href="/travel" className="group block">
            <div className="relative overflow-hidden bg-ink p-8 text-paper shadow-[0_10px_30px_rgba(27,23,20,0.2)] transition-transform group-hover:rotate-1">
              <Image src="/images/jazz.jpg" alt="" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover opacity-70" />
              <div className="absolute inset-0 bg-gradient-to-r from-ink/85 via-ink/50 to-transparent" />
              <div className="relative">
                <p className="font-type text-xs text-paper/70">05</p>
                <h2 className="mt-2 font-display text-5xl italic leading-tight">postcards</h2>
                <p className="mt-6 italic">a travel log →</p>
              </div>
            </div>
            {trips.length > 0 && (
              <ul className="mt-4 space-y-1 font-type text-sm">
                {trips.map((t) => (
                  <li key={t.slug} className="text-ink-soft">↳ {t.location?.startsWith(t.title) ? t.location : [t.title, t.location].filter(Boolean).join(", ")}</li>
                ))}
              </ul>
            )}
          </Link>
        </div>
      </section>

      {/* ───────── 06 running (Strava) ───────── */}
      <RunningLog data={running} races={races} />
    </main>
  );
}
