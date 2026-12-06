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
          <p className="mt-4 font-type text-xs text-ink-soft">{formatDate(post.date)}</p>
        </header>
        <div className="mt-10">
          <PostBody source={post.content} />
        </div>
      </article>
    </main>
  );
}
