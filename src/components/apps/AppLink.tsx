import type { MouseEvent } from "react";
import { Link, useNavigate, type LinkProps } from "react-router-dom";
import { prefersReducedMotion } from "../../lib/motion";
import { showInView } from "../../lib/viewTransition";

/**
 * A link to an app's page that carries the app's icon across: the icon beside
 * the link travels to its place in the page header (View Transitions API).
 * Anywhere that cannot run, it is a plain link.
 *
 * The icon is the `[data-app-icon]` image inside the nearest `[data-app]`.
 */
export default function AppLink({ to, ...rest }: LinkProps & { to: string }) {
  const navigate = useNavigate();

  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    const modified = e.metaKey || e.ctrlKey || e.shiftKey || e.altKey;
    if (e.button !== 0 || modified || !document.startViewTransition || prefersReducedMotion()) return;
    e.preventDefault();

    const icon = e.currentTarget.closest("[data-app]")?.querySelector<HTMLElement>("[data-app-icon]");
    if (icon) icon.style.viewTransitionName = "app-icon";
    showInView(() => navigate(to));
  };

  return <Link {...rest} to={to} onClick={onClick} />;
}
