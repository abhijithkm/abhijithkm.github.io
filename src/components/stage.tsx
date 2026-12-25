import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Pause, Play } from "lucide-react";
import { androidApps, type AndroidApp } from "../data/androidApps";
import { EASE_OUT, prefersReducedMotion } from "../lib/motion";
import AppLink from "./apps/AppLink";

// ─── Phone stage ────────────────────────────────────────────────────
//
// The home page is built around one question: which app is on the phone?
// The selection lives here so the stage, the app list, the nav and the
// accent colour all follow it. Picking an app (a tap on the stage, a tap
// on a row, or scrolling a row to the middle of the screen) re-tints the
// page with that app's own accent.
//
// The phone stays put and apps launch on it the way they do on Android: a
// window opens from the place the app was picked, shows the icon until the
// first screenshot is ready, then gets out of the way.

const FALLBACK_ACCENT = "#2f6bff";
const accentOf = (app?: AndroidApp) => app?.accent ?? FALLBACK_ACCENT;

const OPEN = "inset(0% 0% 0% 0% round 32px)";
const FROM_CENTRE = "inset(43% 38% 43% 38% round 24px)";
const OPEN_SECONDS = 0.46;
const SHOT_SECONDS = 4.2;

interface Launch {
  /** Counts up, so opening an app again is a new window and not the old one. */
  id: number;
  slug: string;
  /** The clip-path the window opens from. */
  from: string;
}

interface StageValue {
  app?: AndroidApp;
  launch: Launch;
  /** `source` is the element that was picked; the window opens from its side. */
  select: (slug: string, source?: Element) => void;
  screen: RefObject<HTMLDivElement | null>;
  /** Screenshots paused by the visitor; kept when the phone changes place. */
  stopped: boolean;
  setStopped: (stopped: boolean) => void;
}

const firstLaunch: Launch = { id: 0, slug: androidApps[0]?.slug ?? "", from: FROM_CENTRE };

const StageContext = createContext<StageValue>({
  launch: firstLaunch,
  select: () => {},
  screen: { current: null },
  stopped: false,
  setStopped: () => {},
});
export const useStage = () => useContext(StageContext);

const clamp = (n: number, min: number, max: number) => Math.min(Math.max(n, min), max);

/** An icon-sized window at the point on the screen nearest to `source`. */
function openFrom(source: Element | undefined, screen: Element | null): string {
  if (!source || !screen?.clientWidth) return FROM_CENTRE;
  const s = screen.getBoundingClientRect();
  const r = source.getBoundingClientRect();
  const [w, h] = [12, 7]; // half the window, in percent of the screen
  const x = clamp(((r.left + r.width / 2 - s.left) / s.width) * 100, w, 100 - w);
  const y = clamp(((r.top + r.height / 2 - s.top) / s.height) * 100, h, 100 - h);
  return `inset(${y - h}% ${100 - x - w}% ${100 - y - h}% ${x - w}% round 24px)`;
}

export function StageProvider({ children }: { children: ReactNode }) {
  const [launch, setLaunch] = useState(firstLaunch);
  const [stopped, setStopped] = useState(false);
  const screen = useRef<HTMLDivElement>(null);
  const app = androidApps.find((a) => a.slug === launch.slug);

  // Stable, because the app list observes its rows with it.
  const select = useCallback((slug: string, source?: Element) => {
    const from = openFrom(source, screen.current);
    setLaunch((l) => (l.slug === slug ? l : { id: l.id + 1, slug, from }));
  }, []);

  return (
    <StageContext.Provider value={{ app, launch, select, screen, stopped, setStopped }}>
      <div className="stage-root" style={{ "--accent": accentOf(app) } as CSSProperties}>
        {children}
      </div>
    </StageContext.Provider>
  );
}

/** Resolves once an image can be shown without a blank frame (or has failed). */
function loaded(src: string) {
  const img = new Image();
  img.src = src;
  return img.decode().catch(() => {});
}

// ─── The app's window ───────────────────────────────────────────────

const slide = {
  enter: (dir: number) => ({ x: `${dir * 100}%` }),
  rest: { x: "0%" },
  leave: (dir: number) => ({ x: `${dir * -30}%` }),
};
const fade = { enter: { opacity: 0 }, rest: { opacity: 1 }, leave: { opacity: 0 } };

function AppWindow({
  app,
  launch,
  shot,
  dir,
  onShown,
  onSwipe,
}: {
  app: AndroidApp;
  launch: Launch;
  shot: number;
  dir: number;
  onShown: () => void;
  onSwipe: (dir: number) => void;
}) {
  const reduced = useReducedMotion();
  const shots = app.screenshots;
  const [splash, setSplash] = useState(true);
  // The very first launch waits for the page's own entrance.
  const delay = launch.id === 0 ? 0.55 : 0;

  // The splash leaves when the window has nearly opened and the first
  // screenshot is ready, whichever is later.
  useEffect(() => {
    let live = true;
    const opened = new Promise((r) => setTimeout(r, (delay + OPEN_SECONDS * 0.8) * 1000));
    Promise.all([opened, shots[0] && loaded(shots[0])]).then(() => {
      if (!live) return;
      setSplash(false);
      onShown();
    });
    return () => {
      live = false;
    };
    // Once per window: the window is keyed by launch.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <motion.div
      className="absolute inset-0 overflow-hidden rounded-[2rem]"
      initial={reduced ? { opacity: 0 } : { clipPath: launch.from }}
      animate={{
        ...(reduced ? { opacity: 1 } : { clipPath: OPEN }),
        transition: { duration: OPEN_SECONDS, ease: EASE_OUT, delay },
      }}
      // The app being left stays underneath and drops back until it is covered.
      exit={reduced ? { opacity: 0 } : { scale: 0.9 }}
      transition={{ duration: OPEN_SECONDS, ease: EASE_OUT }}
    >
      <AnimatePresence initial={false} custom={dir}>
        <motion.img
          key={shot}
          src={shots[shot]}
          alt={`${app.name} screenshot ${shot + 1} of ${shots.length}`}
          draggable={false}
          className="absolute inset-0 h-full w-full touch-pan-y bg-surface-800 object-cover object-top"
          custom={dir}
          variants={reduced ? fade : slide}
          initial="enter"
          animate="rest"
          exit="leave"
          transition={{ duration: 0.45, ease: EASE_OUT }}
          drag={shots.length > 1 ? "x" : false}
          dragDirectionLock
          dragSnapToOrigin
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.4}
          dragMomentum={false}
          onDragEnd={(_, { offset, velocity }) => {
            if (Math.abs(offset.x) > 40 || Math.abs(velocity.x) > 400) onSwipe(offset.x < 0 ? 1 : -1);
          }}
        />
      </AnimatePresence>
      <div
        aria-hidden
        className={`pointer-events-none absolute inset-0 grid place-items-center transition-opacity duration-300 ${
          splash ? "" : "opacity-0"
        }`}
        style={{ background: `color-mix(in oklab, ${accentOf(app)}, #0f1b2d 18%)` }}
      >
        <motion.img
          src={app.icon}
          alt=""
          className="h-20 w-20 rounded-[1.4rem] object-cover shadow-[0_12px_28px_-10px_rgb(15_27_45/0.6)]"
          initial={{ scale: 0.6 }}
          animate={{ scale: splash ? 1 : 1.15 }}
          transition={{ duration: OPEN_SECONDS, ease: EASE_OUT, delay: splash ? delay : 0 }}
        />
      </div>
    </motion.div>
  );
}

// ─── The app picker ─────────────────────────────────────────────────

const ICON = 44;
const STEP = ICON + 10; // icon plus gap-2.5
const PAD = 24; // px-6

// One row that scrolls inside its own width, so it can hold any number of
// apps without pushing the page sideways. The chosen icon moves to the middle.
function AppPicker() {
  const { app, select } = useStage();
  const strip = useRef<HTMLDivElement>(null);
  const at = androidApps.findIndex((a) => a.slug === app?.slug);

  useEffect(() => {
    const el = strip.current;
    el?.scrollTo({
      left: PAD + at * STEP + ICON / 2 - el.clientWidth / 2,
      behavior: prefersReducedMotion() ? "instant" : "smooth",
    });
  }, [at]);

  return (
    <div
      ref={strip}
      role="group"
      aria-label="Choose an app to preview"
      className="app-picker relative -mt-3 mb-1 flex w-max max-w-[calc(100%+3rem)] gap-2.5 overflow-x-auto px-6 py-3 lg:max-w-[max(23rem,calc(100vw-57rem))]"
    >
      {androidApps.map((a) => {
        const on = a.slug === app?.slug;
        return (
          <button
            key={a.slug}
            type="button"
            aria-pressed={on}
            aria-label={a.name}
            onClick={(e) => select(a.slug, e.currentTarget)}
            className={`h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-surface-900 transition-all duration-300 active:scale-95 ${
              on ? "scale-110" : "opacity-60 grayscale hover:opacity-100 hover:grayscale-0"
            }`}
          >
            <img src={a.icon} alt="" data-app-icon={on ? "" : undefined} className="h-full w-full object-cover" />
          </button>
        );
      })}
      <span
        aria-hidden
        className="pointer-events-none absolute left-6 top-3 h-11 w-11 rounded-xl ring-2 ring-accent ring-offset-2 ring-offset-surface-950 transition-transform duration-500 ease-out-soft motion-reduce:transition-none"
        style={{ transform: `translateX(${at * STEP}px) scale(1.1)` }}
      />
    </div>
  );
}

// ─── Stage ──────────────────────────────────────────────────────────

export function PhoneStage() {
  const { app, launch, screen, stopped, setStopped } = useStage();
  const reduced = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const onScreen = useInView(root, { amount: 0.3 });
  // The phone wakes up the first time it is seen.
  const awake = useInView(root, { amount: 0.3, once: true });

  // Which screenshot is up. A new launch starts at the first one again.
  const [pos, setPos] = useState({ launch: launch.id, shot: 0, dir: 1 });
  const { shot, dir } = pos.launch === launch.id ? pos : { shot: 0, dir: 1 };
  const shots = app?.screenshots ?? [];
  const next = (shot + 1) % (shots.length || 1);

  const [due, setDue] = useState("");
  const show = (n: number, d: number) => {
    setDue(""); // or the timer that ran out here before would fire again
    setPos({ launch: launch.id, shot: (n + shots.length) % shots.length, dir: d });
  };

  // Screenshots advance on their own. The active dot fills up as the timer,
  // and holds while the pointer or keyboard focus is on the phone.
  const [shown, setShown] = useState(-1);
  const [pointer, setPointer] = useState(false);
  const [focus, setFocus] = useState(false);
  const auto = !reduced && !stopped && shots.length > 1;
  const running = auto && shown === launch.id && onScreen && !pointer && !focus;

  const key = `${launch.id}:${shot}`;
  const nextSrc = shots[next];

  useEffect(() => {
    if (running) void loaded(nextSrc);
  }, [running, nextSrc]);

  // Time is up: move on, but never to a screenshot that has not arrived.
  useEffect(() => {
    if (due !== key) return;
    let live = true;
    loaded(nextSrc).then(() => live && setPos({ launch: launch.id, shot: next, dir: 1 }));
    return () => {
      live = false;
    };
  }, [due, key, next, nextSrc, launch.id]);

  if (!app) return null;

  return (
    <div ref={root} data-app className="flex w-full min-w-0 flex-col items-center">
      <AppPicker />

      <div
        onPointerEnter={(e) => e.pointerType === "mouse" && setPointer(true)}
        onPointerLeave={() => setPointer(false)}
        onFocus={(e) => setFocus(e.target.matches(":focus-visible"))}
        onBlur={() => setFocus(false)}
      >
        <div
          // Pinned beside the page, it shrinks on short screens to stay whole.
          className="relative aspect-[9/16.5] w-[15.5rem] rounded-[2.5rem] bg-surface-50 p-[0.55rem] lg:w-[clamp(9rem,calc((100svh-20.5rem)*0.545),15.5rem)]"
          style={{
            boxShadow:
              "0 40px 60px -28px color-mix(in oklab, var(--accent), #0f1b2d 35%), 0 2px 0 rgb(255 255 255 / 0.15) inset",
          }}
        >
          <div ref={screen} className="relative h-full w-full overflow-hidden rounded-[2rem] bg-surface-50">
            <AnimatePresence>
              {awake && (
                <AppWindow
                  key={launch.id}
                  app={app}
                  launch={launch}
                  shot={shot}
                  dir={dir}
                  onShown={() => setShown(launch.id)}
                  onSwipe={(d) => show(shot + d, d)}
                />
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="mt-2 flex h-6 items-center justify-center">
          {shots.length > 1 &&
            shots.map((src, n) => (
              <button
                key={src}
                type="button"
                onClick={() => show(n, n < shot ? -1 : 1)}
                aria-label={`Show screenshot ${n + 1}`}
                aria-current={n === shot}
                className="group grid h-6 min-w-6 place-items-center"
              >
                <span
                  className={`block h-1.5 overflow-hidden rounded-full transition-[width] duration-300 ${
                    n === shot ? "w-6 bg-surface-50/25" : "w-1.5 bg-surface-50/55 group-hover:bg-surface-50"
                  }`}
                >
                  {n === shot && (
                    <span
                      key={key}
                      className={`block h-full rounded-full bg-accent ${auto ? "shot-timer" : ""}`}
                      style={{
                        animationDuration: `${SHOT_SECONDS}s`,
                        animationPlayState: running ? "running" : "paused",
                      }}
                      onAnimationEnd={() => setDue(key)}
                    />
                  )}
                </span>
              </button>
            ))}
          {shots.length > 1 && !reduced && (
            <button
              type="button"
              onClick={() => setStopped(!stopped)}
              aria-label={stopped ? "Play screenshots" : "Pause screenshots"}
              className="ml-1 grid h-6 w-6 place-items-center text-surface-100/70 transition-colors hover:text-surface-50"
            >
              {stopped ? <Play size={12} /> : <Pause size={12} />}
            </button>
          )}
        </div>
      </div>

      {/* Two tagline lines are always reserved, so the phone never shifts. */}
      <div key={launch.id} className="caption-in mt-4 min-h-[7.5rem] max-w-[17rem] text-center">
        <h3 className="font-display text-xl font-extrabold text-surface-50">{app.name}</h3>
        <p className="mt-1 text-sm leading-snug text-surface-100/70">{app.tagline}</p>
        <div className="mt-4 flex items-center justify-center gap-4 text-sm font-semibold">
          {app.playStoreUrl && (
            <a
              href={app.playStoreUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-accent-ink hover:underline"
            >
              Google Play <ArrowUpRight size={14} />
            </a>
          )}
          <AppLink to={`/apps/${app.slug}`} className="inline-flex items-center gap-1 text-surface-50 hover:underline">
            Details <ArrowUpRight size={14} />
          </AppLink>
        </div>
      </div>
    </div>
  );
}
