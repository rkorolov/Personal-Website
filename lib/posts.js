import fs from "fs";
import path from "path";
import matter from "gray-matter";

const CONTENT = path.join(process.cwd(), "content");
export const COLLECTIONS = ["paintings", "travel"];

function dir(collection) {
  if (!COLLECTIONS.includes(collection)) throw new Error(`unknown collection: ${collection}`);
  return path.join(CONTENT, collection);
}

function normalize(slug, data) {
  const date = data.date instanceof Date ? data.date.toISOString().slice(0, 10) : data.date ? String(data.date) : null;
  const location = data.location ?? ([data.city, data.country].filter(Boolean).join(", ") || null);
  // number the places in order so pins and inline references share a label
  const places = (data.places ?? [])
    .filter((p) => p && p.id && Number.isFinite(+p.lat) && Number.isFinite(+p.lng))
    .map((p, i) => {
      // photos: accept `photo: "/a.jpg"`, `photos: ["/a.jpg"]` or `photos: [{ src, caption }]`
      const photos = [].concat(p.photos ?? p.photo ?? []).map((ph) => (typeof ph === "string" ? { src: ph } : ph)).filter((ph) => ph?.src);
      return { ...p, id: String(p.id), n: i + 1, lat: +p.lat, lng: +p.lng, photos, thumb: p.thumb ?? photos[0]?.src ?? null };
    });
  // paintings: `painted` (YYYY-MM-DD or YYYY-MM) drives the wall order and the shown year
  const painted = data.painted instanceof Date ? data.painted.toISOString().slice(0, 10) : data.painted ? String(data.painted) : null;
  const year = data.year ?? (painted ? painted.slice(0, 4) : undefined);
  return { slug, ...data, date, painted, year, location, places };
}

/** Files starting with "_" (like _template.mdx) and posts with `draft: true` are skipped. */
export function getPosts(collection) {
  const d = dir(collection);
  if (!fs.existsSync(d)) return [];
  return fs
    .readdirSync(d)
    .filter((f) => /\.mdx?$/.test(f) && !f.startsWith("_"))
    .map((f) => {
      const slug = f.replace(/\.mdx?$/, "");
      const { data } = matter(fs.readFileSync(path.join(d, f), "utf8"));
      return normalize(slug, data);
    })
    .filter((p) => !p.draft)
    .sort(
      (a, b) =>
        (a.order ?? Infinity) - (b.order ?? Infinity) || // manual override, if set
        (b.painted || "").localeCompare(a.painted || "") || // newest painting first
        (b.date || "").localeCompare(a.date || "") ||
        a.slug.localeCompare(b.slug)
    );
}

export function getPost(collection, slug) {
  if (!/^[a-z0-9-]+$/i.test(slug)) return null;
  const d = dir(collection);
  for (const ext of [".mdx", ".md"]) {
    const file = path.join(d, slug + ext);
    if (fs.existsSync(file)) {
      const { data, content } = matter(fs.readFileSync(file, "utf8"));
      if (data.draft) return null;
      return { ...normalize(slug, data), content };
    }
  }
  return null;
}

export function formatDate(iso) {
  if (!iso) return "";
  const d = new Date(`${iso}T12:00:00`);
  return d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }).toLowerCase();
}
