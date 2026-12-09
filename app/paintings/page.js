import Link from "next/link";
import { getPosts } from "@/lib/posts";

export const metadata = { title: "paintings — ruslana korolov" };

function Placard({ p }) {
  return (
    <Link href={`/paintings/${p.slug}`} className="group block">
      {/* the frame takes the painting's own shape, nothing gets cropped */}
      <div className="border-[10px] border-ink bg-paper-deep p-3 shadow-[0_14px_30px_rgba(27,23,20,0.25)] transition-transform duration-500 group-hover:-translate-y-1">
        {p.cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.thumb ?? p.cover} alt={p.title} loading="lazy" decoding="async" className="block h-auto w-full" />
        ) : (
          <div className="flex aspect-[4/5] items-center justify-center font-type text-sm text-ink-soft">[ painting ]</div>
        )}
      </div>
      {/* a quiet caption instead of a museum card */}
      <div className="mt-3 px-1">
        <p className="font-display text-lg italic leading-tight group-hover:text-lacquer">
          {p.title}
          {p.year && <span className="font-type text-xs not-italic text-ink-soft"> · {p.year}</span>}
          {p.kind !== "mine" && p.artist && <span className="text-ink-soft">, {p.artist}</span>}
        </p>
        {p.blurb && <p className="mt-1 line-clamp-2 text-sm leading-snug text-ink-soft">{p.blurb}</p>}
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
        // rows read left-to-right, newest first; frames keep their own shape and hang from a shared top line
        <div className="grid items-start gap-x-10 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((p) => (
            <Placard key={p.slug} p={p} />
          ))}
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
        <p className="font-type text-xs uppercase tracking-[0.3em] text-ink-soft">paintings</p>
        <h1 className="mx-auto mt-4 max-w-3xl font-type text-4xl uppercase leading-snug sm:text-6xl">
          i am a museum of everything i&apos;ve loved
        </h1>
      </header>

      <Wall title="my paintings" note="gallery i" posts={mine} empty="the walls are being hung, check back soon." />
      <Wall title="art i've encountered" note="gallery ii" posts={seen} empty="notes on art i've seen, coming soon." />
    </main>
  );
}
