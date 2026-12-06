"use client";

import { usePathname } from "next/navigation";
import { profile } from "@/content/site";

export default function SiteFooter() {
  const pathname = usePathname();
  if (pathname?.startsWith("/studio")) return null;

  return (
    <footer className="border-t border-ink/15 bg-paper">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 py-14 text-center sm:px-6">
        <p className="font-display text-3xl italic">per aspera, ad astra ✦</p>
        <div className="flex gap-6 font-type text-sm">
          <a className="ink-link" href={`mailto:${profile.email}`}>email</a>
          <a className="ink-link" href={profile.github} target="_blank" rel="noopener noreferrer">github</a>
          <a className="ink-link" href={profile.linkedin} target="_blank" rel="noopener noreferrer">linkedin</a>
        </div>
        <p className="font-type text-xs text-ink-soft">© {new Date().getFullYear()} {profile.name.toLowerCase()}</p>
      </div>
    </footer>
  );
}
