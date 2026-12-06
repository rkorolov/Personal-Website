import Link from "next/link";
import { notFound } from "next/navigation";
import PostBody from "@/app/components/PostBody";
import CityMap from "@/app/components/travel/CityMap";
import PlaceRef from "@/app/components/travel/PlaceRef";
import { getPost, getPosts, formatDate } from "@/lib/posts";

export function generateStaticParams() {
  return getPosts("travel").map((p) => ({ slug: p.slug }));
}

export function generateMetadata({ params }) {
  const post = getPost("travel", params.slug);
  return { title: post ? `${post.title} — ruslana korolov` : "not found" };
}

export default function TravelPost({ params }) {
  const post = getPost("travel", params.slug);
  if (!post) notFound();

  const hasMap = Number.isFinite(+post.lat) && Number.isFinite(+post.lng);
  const byId = Object.fromEntries(post.places.map((p) => [p.id, p]));

  // <Place id="louvre">the Louvre</Place> or <Place id="louvre" /> inside the .mdx
  const components = {
    Place: ({ id, children }) => {
      const place = byId[id];
      if (!place) return <>{children ?? id}</>;
      return hasMap ? (
        <PlaceRef id={place.id} n={place.n}>{children ?? place.name}</PlaceRef>
      ) : (
        <em>{children ?? place.name}</em>
      );
    },
  };

  return (
    <main className="pb-24">
      {hasMap ? (
        <CityMap
          city={post.city ?? post.title}
          country={post.country}
          dateLabel={formatDate(post.date)}
          excerpt={post.excerpt}
          lat={+post.lat}
          lng={+post.lng}
          zoom={post.zoom ?? 13}
          places={post.places}
        />
      ) : (
        <div className="pt-14">
          {post.cover && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={post.cover} alt="" className="h-[60vh] w-full object-cover" />
          )}
          <header className="mx-auto max-w-[68ch] px-4 pt-14 text-center">
            <p className="font-type text-xs uppercase tracking-[0.3em] text-lacquer">{post.location}</p>
            <h1 className="mt-3 font-display text-5xl italic leading-tight sm:text-6xl">{post.title}</h1>
            <p className="mt-4 font-type text-xs text-ink-soft">{formatDate(post.date)}</p>
          </header>
        </div>
      )}

      <article className="px-4 pt-16 sm:px-6">
        <div className="mx-auto mb-10 max-w-[68ch]">
          <Link href="/travel" className="font-type text-xs ink-link">← all postcards</Link>
        </div>
        <PostBody source={post.content} components={components} />
      </article>
    </main>
  );
}
