"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";

type Slide = {
  _id?: string;
  image: string;
  title?: string;
  subtitle?: string;
};

const FALLBACK_SLIDES: Slide[] = [
  {
    image:
      "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1800&q=80",
  },
  {
    image:
      "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1800&q=80",
  },
  {
    image:
      "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1800&q=80",
  },
  {
    image:
      "https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=1800&q=80",
  },
];

export function HeroCarousel({ slides }: { slides: Slide[] }) {
  const list = slides.length ? slides : FALLBACK_SLIDES;
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (list.length <= 1) return;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % list.length);
    }, 2000);
    return () => window.clearInterval(timer);
  }, [list.length]);

  return (
    <section className="relative flex min-h-[70vh] items-end overflow-hidden rounded-[1.75rem] border border-[var(--border-gold)]">
      {list.map((slide, i) => (
        <div
          key={slide._id || slide.image}
          className={`absolute inset-0 bg-cover bg-center transition-opacity duration-700 ease-out ${
            i === index ? "opacity-100" : "opacity-0"
          }`}
          style={{ backgroundImage: `url(${slide.image})` }}
          aria-hidden={i !== index}
        />
      ))}

      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/20" />
      <div className="auth-grid absolute inset-0 opacity-30" />

      <div className="relative z-10 space-y-5 p-8 md:p-14">
        <p className="text-xs uppercase tracking-[0.4em] text-[var(--gold)]">Maison Zoya</p>
        <h1 className="max-w-2xl font-[family-name:var(--font-display)] text-5xl leading-[1.05] text-[var(--gold-soft)] md:text-7xl">
          Zoya
        </h1>
        <p className="max-w-md text-sm leading-relaxed text-[#d9d0c0] md:text-base">
          Curated modern luxury — black, gold, and pieces that feel rare.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Button href="/shop">Shop collection</Button>
          <Button href="/signup" variant="outline">
            Join maison
          </Button>
        </div>
      </div>

      {list.length > 1 ? (
        <div className="absolute bottom-5 right-5 z-10 flex gap-2 md:bottom-8 md:right-8">
          {list.map((slide, i) => (
            <button
              key={slide._id || `${slide.image}-${i}`}
              type="button"
              aria-label={`Go to slide ${i + 1}`}
              onClick={() => setIndex(i)}
              className={`h-2.5 w-2.5 rounded-full transition ${
                i === index ? "bg-[var(--gold)]" : "bg-white/35 hover:bg-white/60"
              }`}
            />
          ))}
        </div>
      ) : null}
    </section>
  );
}
