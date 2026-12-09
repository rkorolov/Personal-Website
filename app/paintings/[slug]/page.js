import Link from "next/link";
import { notFound } from "next/navigation";
import PostBody from "@/app/components/PostBody";
import { getPost, getPosts, formatDate } from "@/lib/posts";

export function generateStaticParams() {
  return getPosts("paintings").map((p) => ({ slug: p.slug }));
}

export function generateMetadata({ params }) {
  const post = getPost("paintings", params.slug);
  return { title: post ? `${post.title} — ruslana korolov` : "not found" };
}

export default function PaintingPost({ params }) {
  const post = getPost("paintings", params.slug);
  if (!post) notFound();

  // walk the gallery: previous / next painting on the same wall
  const wall = getPosts("paintings").filter((p) => (p.kind === "mine") === (post.kind === "mine"));
  const i = wall.findIndex((p) => p.slug === post.slug);
  const prev = i > 0 ? wall[i - 1] : null;
  const next = i >= 0 && i < wall.length - 1 ? wall[i + 1] : null;
  const hasBody = post.content.trim().length > 0;

  return (
    <main className="px-4 pb-24 pt-28 sm:px-6">
      <article>
        <header className="mx-auto max-w-[68ch] text-center">
          <Link href="/paintings" className="font-type text-xs ink-link">← back to the museum</Link>
          <p className="mt-8 font-type text-xs uppercase tracking-[0.3em] text-lacquer">
            {post.kind === "mine" ? "my painting" : "art i've encountered"}
          </p>
          <h1 className="mt-3 font-display text-5xl italic leading-tight sm:text-6xl">{post.title}</h1>
          <p className="mt-3 text-lg">
            {post.kind === "mine" ? "Ruslana Korolov" : post.artist}
            {post.year ? `, ${post.year}` : ""}
          </p>
          {(post.medium || post.location) && (
            <p className="text-ink-soft italic">{[post.medium, post.dimensions, post.location].filter(Boolean).join(" · ")}</p>
          )}
          {post.kind !== "mine" && <p className="mt-4 font-type text-xs text-ink-soft">{formatDate(post.date)}</p>}
        </header>

        {post.cover && (
          <figure className="mx-auto mt-10 w-fit max-w-full border-[12px] border-ink bg-paper-deep p-4 shadow-[0_20px_50px_rgba(27,23,20,0.3)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={post.cover} alt={post.title} className="block h-auto max-h-[78svh] w-auto max-w-full" />
          </figure>
        )}

        {post.blurb && (
          <p className="mx-auto mt-8 max-w-[52ch] text-center font-display text-2xl italic leading-snug text-ink-soft">{post.blurb}</p>
        )}

        {hasBody && (
          <div className="mt-14">
            <PostBody source={post.content} />
          </div>
        )}

        {(prev || next) && (
          <nav className="mx-auto mt-16 flex max-w-3xl items-baseline justify-between gap-6 border-t border-ink/20 pt-6 font-type text-sm" aria-label="more paintings">
            {prev ? (
              <Link href={`/paintings/${prev.slug}`} className="ink-link">← {prev.title}</Link>
            ) : <span />}
            {next ? (
              <Link href={`/paintings/${next.slug}`} className="ink-link text-right">{next.title} →</Link>
            ) : <span />}
          </nav>
        )}
      </article>
    </main>
  );
}
