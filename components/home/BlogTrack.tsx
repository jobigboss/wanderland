"use client";

import { useRef } from "react";

/**
 * Client-only scroll shell for the blog carousel. Holds just the ref +
 * prev/next handlers; the card markup itself is server-rendered and passed
 * in as `children` so it ships as static HTML instead of being hydrated.
 */
export default function BlogTrack({ children }: { children: React.ReactNode }) {
  const trackRef = useRef<HTMLDivElement>(null);

  const scroll = (dir: number) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: Math.round(el.clientWidth * 0.8) * dir, behavior: "smooth" });
  };

  return (
    <>
      <div
        ref={trackRef}
        className="flex gap-5.5 overflow-x-auto px-1 pt-2 pb-4 [scroll-snap-type:x_proximity] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </div>

      <div className="mt-5.5 flex justify-center gap-3.5">
        <button
          type="button"
          aria-label="ก่อนหน้า"
          onClick={() => scroll(-1)}
          className="grid h-13.5 w-13.5 place-items-center rounded-full border-[1.5px] border-black/20 text-[1.4rem] text-[#171a1d] transition hover:border-[#171a1d] hover:bg-[#171a1d] hover:text-white"
        >
          &#8592;
        </button>
        <button
          type="button"
          aria-label="ถัดไป"
          onClick={() => scroll(1)}
          className="grid h-13.5 w-13.5 place-items-center rounded-full border-[1.5px] border-green text-[1.4rem] text-green-text transition hover:bg-green hover:text-white"
        >
          &#8594;
        </button>
      </div>
    </>
  );
}
