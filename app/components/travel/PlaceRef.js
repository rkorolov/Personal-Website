"use client";

import { PLACE_EVENT } from "./events";

/** Inline mention of a pinned place in a travel post. Click to fly the map up top to it. */
export default function PlaceRef({ id, n, children }) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new CustomEvent(PLACE_EVENT, { detail: { id } }))}
      className="group inline font-[inherit] italic text-lacquer decoration-lacquer/40 underline-offset-4 hover:underline"
      title="show on the map"
    >
      {children}
      <sup className="ml-0.5 inline-grid h-4 w-4 -translate-y-0.5 place-items-center rounded-full bg-lacquer align-super font-type text-[10px] not-italic text-paper">
        {n}
      </sup>
    </button>
  );
}
