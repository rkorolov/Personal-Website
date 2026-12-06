import { MDXRemote } from "next-mdx-remote/rsc";

// Extra components available inside any .mdx post.
const baseComponents = {
  // <Figure src="/images/..." caption="..." />
  Figure: ({ src, alt = "", caption }) => (
    <figure className="my-10">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt || caption || ""} className="w-full border border-ink/10 shadow-[0_10px_30px_rgba(27,23,20,0.15)]" />
      {caption && <figcaption className="mt-3 text-center font-type text-xs text-ink-soft">{caption}</figcaption>}
    </figure>
  ),
  // <Gallery>{figures or imgs}</Gallery>
  Gallery: ({ children }) => <div className="not-prose my-10 grid grid-cols-1 gap-4 sm:grid-cols-2">{children}</div>,
};

export default function PostBody({ source, components = {} }) {
  return (
    <div className="prose prose-lg mx-auto max-w-[68ch] font-serif prose-headings:font-display prose-headings:font-medium prose-headings:italic prose-a:text-lacquer prose-blockquote:border-l-lacquer prose-blockquote:font-display prose-blockquote:text-2xl prose-blockquote:not-italic prose-img:shadow-lg">
      <MDXRemote source={source} components={{ ...baseComponents, ...components }} />
    </div>
  );
}
