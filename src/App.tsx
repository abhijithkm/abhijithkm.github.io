import { useLayoutEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { ThemeProvider } from "./context/ThemeContext";
import { reportPageShown } from "./lib/viewTransition";
// Not lazy: the /apps pages arrive as finished HTML (scripts/prerender.js), and
// waiting for a chunk would replace that with a spinner.
import Home from "./pages/Home";
import AppsIndex from "./pages/apps/AppsIndex";
import AppDetail from "./pages/apps/AppDetail";
import AppPrivacy from "./pages/apps/AppPrivacy";
import NotFound from "./pages/NotFound";

function ScrollToTop() {
  const { pathname } = useLocation();
  // Before paint, so a view transition captures the new page at its top.
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    reportPageShown();
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <ThemeProvider>
      {/* With reduced motion on, framer keeps fades and drops movement. */}
      <MotionConfig reducedMotion="user">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/apps" element={<AppsIndex />} />
          <Route path="/apps/:slug" element={<AppDetail />} />
          <Route path="/apps/:slug/privacy" element={<AppPrivacy />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        {/* Last: scrolling forces a layout, and the page must be ready for it. */}
        <ScrollToTop />
      </MotionConfig>
    </ThemeProvider>
  );
}
