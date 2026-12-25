import { useEffect } from "react";
import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import About from "../components/About";
import AndroidApps from "../components/AndroidApps";
import HobbyApps from "../components/HobbyApps";
import Skills from "../components/Skills";
import Experience from "../components/Experience";
import Contact from "../components/Contact";
import Footer from "../components/Footer";
import CommandPalette from "../components/search/CommandPalette";
import { PhoneStage, StageProvider } from "../components/stage";
import { usePageMeta } from "../hooks/usePageMeta";
import { useWide } from "../hooks/useWide";
import { personalDetails } from "../data/profile";
import { scrollToSectionWhenReady } from "../lib/sectionNav";

export default function Home() {
  const wide = useWide();

  usePageMeta({
    title: `${personalDetails.name} — ${personalDetails.tagline}`,
    description:
      "Full-Stack Software Engineer building enterprise React + .NET applications with AWS cloud infrastructure.",
    path: "/",
  });

  // Land on the section named in the URL: on a shared link, and on the back
  // button from an app page, where the entry we left carries the hash the
  // scroll-spy last wrote.
  useEffect(() => {
    // The browser's own restoration would fight the scroll below.
    if ("scrollRestoration" in window.history) window.history.scrollRestoration = "manual";

    let cancel: (() => void) | undefined;

    const jumpToHash = () => {
      cancel?.();
      const hash = window.location.hash;
      if (!hash || hash === "#") return;
      cancel = scrollToSectionWhenReady(hash);
    };

    jumpToHash();
    window.addEventListener("popstate", jumpToHash);
    return () => {
      cancel?.();
      window.removeEventListener("popstate", jumpToHash);
      if ("scrollRestoration" in window.history) window.history.scrollRestoration = "auto";
    };
  }, []);

  return (
    <StageProvider>
      <Navbar />
      <div className="mx-auto max-w-7xl px-6 lg:grid lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-20">
        <main className="min-w-0">
          <Hero />
          {/* Not lazy: the links in the nav and hero need them from the start. */}
          <About />
          <AndroidApps />
          <HobbyApps />
          <Skills />
          <Experience />
          <Contact />
        </main>
        {/* One phone at a time: on narrow screens it sits in the apps section. */}
        {wide && (
          <aside aria-label="App preview">
            <div
              className="rise sticky top-20 flex h-[calc(100vh-6rem)] items-center justify-center"
              style={{ animationDelay: "0.2s" }}
            >
              <PhoneStage />
            </div>
          </aside>
        )}
      </div>
      <Footer />
      <CommandPalette />
    </StageProvider>
  );
}
