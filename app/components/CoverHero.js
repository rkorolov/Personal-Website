/**
 * The hero as a mid-century magazine cover: one of my paintings as the cover art,
 * my name in my own scrapbook cut-out letters, and an issue date in the corner.
 * (An homage to the 1960s New Yorker covers. The masthead lettering is our own serif.)
 */
export default function CoverHero({ painting, issueDate, corner }) {
  return (
    <section id="top" className="relative h-[100svh] min-h-[560px] overflow-hidden bg-ink" aria-label="Ruslana Korolov">
      {/* cover art */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={painting.cover} alt="" className="absolute inset-0 h-full w-full object-cover" fetchPriority="high" />
      {/* a little shade under the masthead so the gold reads on any sky */}
      <div className="absolute inset-x-0 top-0 h-[45%] bg-gradient-to-b from-ink/45 via-ink/15 to-transparent" />

      <header className="relative px-5 pt-20 text-[#EBC660] [text-shadow:0_1px_2px_rgba(27,23,20,0.45)] sm:px-12 sm:pt-20">
        <div className={`flex items-baseline font-display text-base sm:text-2xl ${corner ? "justify-between" : "justify-start"}`}>
          <span>{issueDate}</span>
          {corner && <span>{corner}</span>}
        </div>
        {/* my own scrapbook cut-out letters (public/images/title/ruslana-cutouts.png) */}
        <h1 className="mt-6 text-center [text-shadow:none] sm:mt-4">
          <span className="mb-3 inline-block -rotate-2 bg-[#F4EEE2] px-3 py-1 font-type text-sm lowercase tracking-[0.2em] text-ink shadow-[0_2px_0_rgba(27,23,20,0.25)] sm:text-base">
            the blog of
          </span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/title/ruslana-cutouts.png"
            alt="Ruslana Korolov"
            width={1156}
            height={163}
            className="mx-auto block h-auto w-[92vw] max-w-[1000px] sm:w-[72vw]"
          />
        </h1>
      </header>

      <p className="absolute bottom-5 right-5 font-type text-[11px] text-paper [text-shadow:0_1px_2px_rgba(0,0,0,0.6)]">
        cover: <a href={`/paintings/${painting.slug}`} className="ink-link italic">{painting.title}</a>, ruslana korolov
      </p>
      <p className="absolute bottom-5 left-1/2 -translate-x-1/2 font-type text-xs text-paper [text-shadow:0_1px_2px_rgba(0,0,0,0.6)]">scroll ↓</p>
    </section>
  );
}

/** "Dec. 6, 2026" in the old magazine style (no period after May/June/July). */
export function issueDateLabel(d = new Date()) {
  const month = d.toLocaleDateString("en-US", { month: "short", timeZone: "America/Los_Angeles" });
  const day = d.toLocaleDateString("en-US", { day: "numeric", timeZone: "America/Los_Angeles" });
  const year = d.toLocaleDateString("en-US", { year: "numeric", timeZone: "America/Los_Angeles" });
  return `${month}${["May", "Jun", "Jul"].includes(month) ? "" : "."} ${day}, ${year}`;
}
