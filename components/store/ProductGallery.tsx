"use client";

import { useState } from "react";

export function ProductGallery({
  images,
  title,
}: {
  images: string[];
  title: string;
}) {
  const list = images.length ? images : [""];
  const [active, setActive] = useState(0);
  const current = list[active] || list[0];

  return (
    <div className="overflow-hidden rounded-[1.5rem] border border-[var(--border-gold)] bg-black/40">
      <div className="aspect-[4/5] bg-[#121212]">
        {current ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={current}
            alt={title}
            className="h-full w-full object-cover transition duration-300"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-[var(--muted)]">
            No image
          </div>
        )}
      </div>

      {list.length > 1 ? (
        <div className="flex gap-2 overflow-x-auto p-3">
          {list.map((img, idx) => (
            <button
              key={`${img}-${idx}`}
              type="button"
              onClick={() => setActive(idx)}
              className={`h-16 w-16 shrink-0 overflow-hidden rounded-lg border transition ${
                idx === active
                  ? "border-[var(--gold)] ring-1 ring-[var(--gold)]"
                  : "border-[var(--border-gold)] opacity-70 hover:opacity-100"
              }`}
            >
              {img ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={img} alt="" className="h-full w-full object-cover" />
              ) : null}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
