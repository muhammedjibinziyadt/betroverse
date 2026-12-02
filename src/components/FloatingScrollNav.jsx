"use client";

import { useEffect, useState, useCallback } from "react";
import { usePathname } from "next/navigation";
import styles from "./FloatingScrollNav.module.css";

const RING_RADIUS = 20;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export default function FloatingScrollNav() {
  const pathname = usePathname();
  const [navState, setNavState] = useState({
    showTop: false,
    showBottom: false,
    progress: 0,
  });

  const isAdminRoute = Boolean(pathname && pathname.startsWith("/admin"));

  const computeScrollState = useCallback(() => {
    if (typeof window === "undefined") return;

    const scrollY = window.scrollY || window.pageYOffset || 0;
    const viewportH =
      window.innerHeight || document.documentElement.clientHeight || 0;
    const docH = Math.max(
      document.documentElement.scrollHeight,
      document.body ? document.body.scrollHeight : 0
    );
    const maxScroll = Math.max(0, docH - viewportH);

    if (maxScroll < 120) {
      setNavState({ showTop: false, showBottom: false, progress: 0 });
      return;
    }

    const topThreshold = Math.min(180, Math.max(80, maxScroll * 0.2));
    const showTop = scrollY > topThreshold;

    const footer = document.querySelector("footer");
    let atFooter = scrollY >= maxScroll - 80;
    if (footer) {
      const fRect = footer.getBoundingClientRect();
      if (fRect.top <= viewportH - 80) {
        atFooter = true;
      }
    }
    const showBottom = !atFooter;
    const progress = Math.min(1, Math.max(0, scrollY / maxScroll));

    setNavState((prev) => {
      if (
        prev.showTop === showTop &&
        prev.showBottom === showBottom &&
        Math.abs(prev.progress - progress) < 0.005
      ) {
        return prev;
      }
      return { showTop, showBottom, progress };
    });
  }, []);

  useEffect(() => {
    if (isAdminRoute) return;

    let rafId = null;
    const scheduleUpdate = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        computeScrollState();
      });
    };

    computeScrollState();
    const lateRecalc = window.setTimeout(computeScrollState, 350);

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });

    let resizeObserver = null;
    if (typeof window.ResizeObserver === "function" && document.body) {
      resizeObserver = new window.ResizeObserver(scheduleUpdate);
      resizeObserver.observe(document.body);
    }

    return () => {
      window.clearTimeout(lateRecalc);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      if (resizeObserver) resizeObserver.disconnect();
    };
  }, [isAdminRoute, pathname, computeScrollState]);

  const prefersReducedMotion = () =>
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const handleScrollToTop = () => {
    if (typeof window === "undefined") return;
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  };

  const handleScrollToBottom = () => {
    if (typeof window === "undefined") return;
    const currentY = window.scrollY || window.pageYOffset || 0;
    const viewportH =
      window.innerHeight || document.documentElement.clientHeight || 0;
    const docH = Math.max(
      document.documentElement.scrollHeight,
      document.body ? document.body.scrollHeight : 0
    );
    const maxScroll = Math.max(0, docH - viewportH);
    const footer = document.querySelector("footer");

    let targetTop = maxScroll;
    if (footer) {
      const fTop = footer.getBoundingClientRect().top + currentY;
      targetTop = footer.offsetHeight > viewportH ? fTop : maxScroll;
    }

    window.scrollTo({
      top: targetTop,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  };

  if (isAdminRoute) return null;

  const dashOffset =
    RING_CIRCUMFERENCE * (1 - Math.min(1, Math.max(0, navState.progress)));

  return (
    <nav
      className={styles.navStack}
      aria-label="Page Scroll Navigation"
      data-floating-scroll-nav="true"
    >
      <button
        type="button"
        className={`${styles.scrollBtn} ${styles.topBtn} ${
          navState.showTop ? styles.isVisible : styles.isHidden
        }`}
        onClick={handleScrollToTop}
        aria-label="Scroll to top"
        title="Scroll to top"
        aria-hidden={!navState.showTop}
        tabIndex={navState.showTop ? 0 : -1}
        data-scroll-action="top"
      >
        <svg
          className={styles.progressRing}
          viewBox="0 0 44 44"
          aria-hidden="true"
        >
          <circle className={styles.progressTrack} cx="22" cy="22" r={RING_RADIUS} />
          <circle
            className={styles.progressArc}
            cx="22"
            cy="22"
            r={RING_RADIUS}
            strokeDasharray={RING_CIRCUMFERENCE}
            strokeDashoffset={dashOffset}
          />
        </svg>
        <i className="ri-arrow-up-line" aria-hidden="true"></i>
      </button>

      <button
        type="button"
        className={`${styles.scrollBtn} ${styles.bottomBtn} ${
          navState.showBottom ? styles.isVisible : styles.isHidden
        }`}
        onClick={handleScrollToBottom}
        aria-label="Scroll to footer"
        title="Scroll to footer"
        aria-hidden={!navState.showBottom}
        tabIndex={navState.showBottom ? 0 : -1}
        data-scroll-action="bottom"
      >
        <i className="ri-arrow-down-line" aria-hidden="true"></i>
      </button>
    </nav>
  );
}
