import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import SectionWrapper from "./SectionWrapper";
import AppLink from "./apps/AppLink";
import { PhoneStage, useStage } from "./stage";
import { androidApps } from "../data/androidApps";
import { useReveal } from "../hooks/useReveal";
import { useWide } from "../hooks/useWide";
import { EASE_OUT, prefersReducedMotion } from "../lib/motion";

export default function AndroidApps() {
  const { app, select } = useStage();
  const wide = useWide();
  const list = useReveal<HTMLUListElement>();
  const phone = useRef<HTMLDivElement>(null);
  const timer = useRef(0);

  // On a wide screen the phone is pinned beside the list, so the row that
  // crosses the middle of the viewport becomes the app on the phone. It has
  // to stay there a moment: scrolling straight past launches nothing.
  useEffect(() => {
    if (!wide || !list.current) return;
    const io = new IntersectionObserver(
      (entries) => {
        window.clearTimeout(timer.current);
        const row = entries.findLast((e) => e.isIntersecting)?.target as HTMLElement | undefined;
        if (!row) return;
        timer.current = window.setTimeout(() => select(row.dataset.slug ?? "", row), 110);
      },
      { rootMargin: "-50% 0px -50% 0px" }
    );
    for (const row of list.current.children) io.observe(row);
    return () => {
      io.disconnect();
      window.clearTimeout(timer.current);
    };
  }, [select, wide, list]);

  // On a narrow screen the phone sits above the list, so bring it into view
  // first: otherwise the app would open where nobody can see it.
  const pick = (slug: string, row: Element) => {
    window.clearTimeout(timer.current);
    if (wide) return select(slug, row);
    const reduced = prefersReducedMotion();
    phone.current?.scrollIntoView({ block: "center", behavior: reduced ? "instant" : "smooth" });
    timer.current = window.setTimeout(() => select(slug, row), reduced ? 0 : 450);
  };

  if (androidApps.length === 0) return null;
  const live = androidApps.filter((a) => a.playStoreUrl).length;

  return (
    <SectionWrapper
      id="android-apps"
      eyebrow={`Shipped / ${live} live on Google Play`}
      title="Android apps"
      subtitle="Built on evenings and weekends and published under my own name. Each has its own page and privacy policy."
    >
      {/* Below the lg breakpoint the stage is not pinned, so it sits here. */}
      {!wide && (
        <div ref={phone} className="mb-10">
          <PhoneStage />
        </div>
      )}

      <ul ref={list} className="ruled">
        {androidApps.map((a) => {
          const on = a.slug === app?.slug;
          return (
            <li key={a.slug} data-slug={a.slug} data-app>
              {/* One highlight for the whole list: it slides to the open app. */}
              {on && (
                <motion.span
                  aria-hidden
                  layoutId="open-app"
                  className="absolute inset-0 bg-accent-soft"
                  transition={{ duration: 0.45, ease: EASE_OUT }}
                />
              )}
              <div className="relative flex items-center gap-4 px-3 py-6">
                <button
                  type="button"
                  onClick={(e) => pick(a.slug, e.currentTarget)}
                  className="flex min-w-0 flex-1 items-center gap-4 text-left"
                  aria-pressed={on}
                >
                  <img
                    src={a.icon}
                    alt=""
                    data-app-icon
                    className="h-14 w-14 shrink-0 rounded-2xl bg-surface-800 object-cover"
                  />
                  <span className="min-w-0">
                    <span className="block font-display text-xl font-extrabold leading-tight text-surface-50">
                      {a.name}
                    </span>
                    <span className="mt-1 block text-sm leading-snug text-surface-100/70">{a.tagline}</span>
                    <span className="label mt-2 block !text-[0.64rem] !text-surface-100/55">
                      {[a.category, a.releaseYear, a.playStoreUrl ? "Live on Play" : null]
                        .filter(Boolean)
                        .join(" / ")}
                    </span>
                  </span>
                </button>
                <AppLink
                  to={`/apps/${a.slug}`}
                  aria-label={`${a.name} details`}
                  className="shrink-0 rounded-full border border-surface-50/15 p-2.5 text-surface-50 transition-colors hover:border-accent hover:text-accent-ink"
                >
                  <ArrowRight size={16} />
                </AppLink>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="mt-6 text-sm">
        <Link to="/apps" className="font-semibold text-accent-ink hover:underline">
          All Android apps
        </Link>
      </p>
    </SectionWrapper>
  );
}
