import { useLayoutEffect, useRef } from "react";
import { skipEntrance } from "../lib/motion";

/**
 * Marks each direct child with `data-in` the first time it reaches the screen;
 * the `.reveal`, `.ruled` and `.trail` rules in index.css do the rest.
 *
 * Children are watched one by one, never the whole list: a ratio threshold on
 * a list taller than the screen may never be met, which would leave it hidden.
 * Children that arrive together are numbered (--i) so they follow each other.
 *
 * `line` is how far down the screen a child has to rise, in percent.
 */
export function useReveal<T extends HTMLElement>(line = 94) {
  const ref = useRef<T>(null);

  // Before paint, so skipped entrances never show their hidden state.
  useLayoutEffect(() => {
    const children = [...(ref.current?.children ?? [])] as HTMLElement[];
    if (skipEntrance()) {
      children.forEach((c) => (c.dataset.in = ""));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        let n = 0;
        for (const e of entries) {
          // Already scrolled past (a jump down the page) counts as seen.
          if (!e.isIntersecting && e.boundingClientRect.top > 0) continue;
          const el = e.target as HTMLElement;
          el.style.setProperty("--i", String(Math.min(n++, 8)));
          el.dataset.in = "";
          io.unobserve(el);
        }
      },
      { rootMargin: `0px 0px ${line - 100}% 0px` }
    );
    children.forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, [line]);

  return ref;
}
