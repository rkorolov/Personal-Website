"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const links = [
  { href: "/#about", label: "about" },
  { href: "/#work", label: "work" },
  { href: "/#projects", label: "projects" },
  { href: "/paintings", label: "paintings" },
  { href: "/travel", label: "travel" },
];

export default function SiteNav() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (pathname?.startsWith("/studio")) return null;
  const overCover = pathname === "/" && !scrolled;

  return (
    <nav
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled ? "bg-paper/90 backdrop-blur-sm border-b border-ink/10" : "bg-transparent"
      } ${overCover ? "text-[#EBC660] [text-shadow:0_1px_2px_rgba(27,23,20,0.45)]" : "text-ink"}`}
    >
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="font-display text-2xl italic tracking-tight" aria-label="home">
          r.k.
        </Link>
        <ul className="flex gap-3 font-type text-[13px] sm:gap-6 sm:text-sm">
          {links.map((l) => (
            <li key={l.href} className={l.href === "/#about" || l.href === "/#work" ? "hidden sm:block" : ""}>
              <Link href={l.href} className="ink-link pb-0.5">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
