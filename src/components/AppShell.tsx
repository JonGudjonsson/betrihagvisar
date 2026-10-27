import { useEffect, useRef } from "react";
import { Link, Outlet, useLocation, useNavigationType } from "react-router-dom";
import { RELEASE } from "../data/figures";
import { TopNav } from "./TopNav";

/**
 * Scroll position of each history entry, so going back lands where the reader left off.
 * Kept in sessionStorage so it also survives reloading the page they went on to.
 */
const SCROLL_KEY = "betrihagvisar:scroll-positions";
const scrollByKey = new Map<string, number>(
  (() => {
    try {
      return Object.entries(JSON.parse(sessionStorage.getItem(SCROLL_KEY) ?? "{}") as Record<string, number>);
    } catch {
      return [];
    }
  })(),
);
let persistTimer = 0;
function rememberScroll(key: string, y: number) {
  scrollByKey.delete(key);
  scrollByKey.set(key, y);
  window.clearTimeout(persistTimer);
  persistTimer = window.setTimeout(() => {
    try {
      while (scrollByKey.size > 50) scrollByKey.delete(scrollByKey.keys().next().value as string);
      sessionStorage.setItem(SCROLL_KEY, JSON.stringify(Object.fromEntries(scrollByKey)));
    } catch {
      /* storage unavailable: positions still work for this page load */
    }
  }, 200);
}

/** Scroll to `top`, retrying for a moment while the page is still too short (sets and charts load lazily). */
function restoreScroll(top: number) {
  const until = Date.now() + 1500;
  let stop = false;
  const cancel = () => (stop = true);
  const events = ["wheel", "touchstart", "keydown", "mousedown"] as const;
  events.forEach((e) => window.addEventListener(e, cancel, { once: true, passive: true }));
  const step = () => {
    if (stop) return;
    window.scrollTo({ top });
    if (Math.abs(window.scrollY - top) > 1 && Date.now() < until) requestAnimationFrame(step);
    else events.forEach((e) => window.removeEventListener(e, cancel));
  };
  step();
}

/**
 * Scrolls to top (or, going back, to where that page was left) and moves focus to main content
 * on route change. The chapter pages (/section/…) scroll themselves, and moving between
 * chapters keeps focus where it is.
 */
function RouteFocus() {
  const { pathname, key } = useLocation();
  const navType = useNavigationType();
  const first = useRef(true);
  const prev = useRef(pathname);
  // Updated while rendering: a scroll caused by the new page's layout belongs to the new entry.
  const keyRef = useRef(key);
  keyRef.current = key;

  useEffect(() => {
    const onScroll = () => rememberScroll(keyRef.current, window.scrollY);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const chapters = pathname.startsWith("/section/");
    const withinChapters = chapters && prev.current.startsWith("/section/");
    prev.current = pathname;
    if (!chapters) {
      const saved = navType === "POP" ? scrollByKey.get(key) : undefined;
      if (saved) restoreScroll(saved);
      else window.scrollTo({ top: 0 });
    }
    if (first.current) {
      first.current = false;
      return;
    }
    if (!withinChapters) document.getElementById("main")?.focus({ preventScroll: true });
  }, [pathname]);
  return null;
}

export function AppShell() {
  return (
    <div id="app-shell">
      <a className="skip-link" href="#main" onClick={(e) => {
        e.preventDefault();
        document.getElementById("main")?.focus();
      }}>
        Fara beint í efni
      </a>
      <RouteFocus />
      <TopNav />
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <footer className="site-footer">
        <div className="site-footer__inner">
          <img className="wordmark__img wordmark__img--sm" src={`${import.meta.env.BASE_URL}brand/hagvisar-wordmark.svg`} alt="Hagvísar" />
          <p>
            Tölur úr Hagvísum Seðlabanka Íslands, útgáfa {RELEASE.label}. Sýnidæmi að nýrri vefútgáfu; innskráning og áskriftir eru hermdar.
          </p>
          <Link to="/about">Um verkefnið</Link>
        </div>
      </footer>
    </div>
  );
}
