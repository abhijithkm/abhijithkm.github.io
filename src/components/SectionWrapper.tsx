import clsx from "clsx";
import type { ReactNode } from "react";
import { useReveal } from "../hooks/useReveal";

interface Props {
  id: string;
  /** Mono marker above the title */
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  children: ReactNode;
  className?: string;
}

// Sections live inside the left column of the home page, so they carry
// vertical rhythm only: the page container owns width and side padding.
//
// Only the heading arrives here. Each section's content has its own entrance.
export default function SectionWrapper({ id, eyebrow, title, subtitle, children, className }: Props) {
  const header = useReveal<HTMLElement>();

  return (
    <section id={id} className={clsx("scroll-mt-16 py-16 md:py-24", className)}>
      {title && (
        <header ref={header} className="reveal mb-10 max-w-xl">
          {eyebrow && <p className="label mb-3">{eyebrow}</p>}
          <h2 className="font-display text-4xl font-extrabold leading-[1.05] text-surface-50 sm:text-[2.75rem]">
            {title}
          </h2>
          {subtitle && <p className="mt-4 text-lg leading-relaxed text-surface-100/70">{subtitle}</p>}
        </header>
      )}
      {children}
    </section>
  );
}
