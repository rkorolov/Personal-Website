// Points for a jagged hand-drawn-ish star (like the red stars on the collage).
export function starPoints(cx, cy, outer, inner, n = 8, jitter = 0) {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 === 0 ? outer * (1 - jitter * ((i * 37) % 7) / 7) : inner;
    const a = (Math.PI * i) / n - Math.PI / 2;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(" ");
}
