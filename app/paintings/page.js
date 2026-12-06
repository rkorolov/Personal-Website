import Link from "next/link";
import { getPosts } from "@/lib/posts";

export const metadata = { title: "paintings — ruslana korolov" };

function Placard({ p }) {
  return (
    <Link href={`/paintings/${p.slug}`} className="group block">
      <div className="border-[10px] border-ink bg-paper-deep p-3 shadow-[0_14px_30px_rgba(27,23,20,0.25)] transition-transform duration-500 group-hover:-translate-y-1">
        {p.cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.cover} alt={p.title} className="aspect-[4/5] w-full object-cover" />
        ) : (
          <div className="flex aspect-[4/5] items-center justify-center font-type text-sm text-ink-soft">[ painting ]</div>
        )}
      </div>
      {/* museum wall label */}
      <div className="mx-auto mt-5 w-[85%] bg-white/70 px-4 py-3 text-sm shadow-sm">
        <p className="font-display text-lg italic leading-tight">{p.title}{p.year ? `, ${p.year}` : ""}</p>
        <p className="mt-0.5">{p.kind === "mine" ? "Ruslana Korolov" : p.artist}</p>
        {p.medium && <p className="text-ink-soft">{p.medium}{p.dimensions ? ` · ${p.dimensions}` : ""}</p>}
      </div>
    </Link>
  );
}

function Wall({ title, note, posts, empty }) {
  return (
    <section className="mt-20">
      <div className="mb-10 flex items-baseline justify-between gap-4 border-b border-ink/20 pb-3">
        <h2 className="font-display text-4xl italic">{title}</h2>
        <p className="font-type text-xs text-ink-soft">{note}</p>
      </div>
      {posts.length ? (
        <div className="grid gap-x-10 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((p) => <Placard key={p.slug} p={p} />)}
        </div>
      ) : (
        <p className="font-type text-sm text-ink-soft">{empty}</p>
      )}
    </section>
  );
}

export default function Paintings() {
  const posts = getPosts("paintings");
  const mine = posts.filter((p) => p.kind === "mine");
  const seen = posts.filter((p) => p.kind !== "mine");

  return (
    <main className="mx-auto max-w-6xl px-4 pb-24 pt-28 sm:px-6">
      <header className="bg-rose px-6 py-14 text-center shadow-[0_10px_30px_rgba(27,23,20,0.12)] sm:px-12">
        <p className="font-type text-xs uppercase tracking-[0.3em] text-ink-soft">side b · 04</p>
        <h1 className="mx-auto mt-4 max-w-3xl font-type text-4xl uppercase leading-snug sm:text-6xl">
          i am a museum of everything i&apos;ve loved
        </h1>
      </header>

      <Wall title="my paintings" note="gallery i" posts={mine} empty="the walls are being hung, check back soon." />
      <Wall title="art i've encountered" note="gallery ii" posts={seen} empty="notes on art i've seen, coming soon." />
    </main>
  );
}
