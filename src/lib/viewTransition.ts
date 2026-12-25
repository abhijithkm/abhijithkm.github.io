// The router commits a new page some time after navigate() returns, so the
// view transition waits until App reports that the page is in the DOM.
let pageShown: (() => void) | undefined;
let changing = false;

/** Run a navigation inside a view transition. */
export function showInView(go: () => void) {
  // A second press while the page is already changing adds nothing.
  if (changing) return;
  changing = true;
  const transition = document.startViewTransition(
    () =>
      new Promise<void>((resolve) => {
        pageShown = resolve;
        // The screen is frozen until this resolves, so never wait for good.
        window.setTimeout(resolve, 1000);
        go();
      })
  );
  void transition.updateCallbackDone.finally(() => (changing = false));
}

/** Called by App once a new route is in the DOM and scrolled into place. */
export function reportPageShown() {
  pageShown?.();
  pageShown = undefined;
}
