import { useSyncExternalStore } from "react";

// In rem like Tailwind's own query, so both agree whatever the browser font size.
const wide = window.matchMedia("(min-width: 64rem)");

const subscribe = (onChange: () => void) => {
  wide.addEventListener("change", onChange);
  return () => wide.removeEventListener("change", onChange);
};

/** True from Tailwind's lg breakpoint up, where the phone is pinned beside the page. */
export const useWide = () => useSyncExternalStore(subscribe, () => wide.matches);
