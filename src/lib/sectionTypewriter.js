/**
 * Scroll-triggered character-by-character typewriter animation
 * scoped ONLY to the Services (#services) and Process (#process) sections.
 *
 * Uses inline typed/untyped flow spans so full card heights, line wraps,
 * and centered headings are reserved upfront with zero layout shift.
 */

const SECTION_CONFIGS = [
  {
    sectionSelector: "#services",
    headingSelector: "h3",
    cardSelector: ".room__card",
    titleSelector: "h4",
    descSelector: "p",
    headingLeadMs: 240,
    cardStaggerMs: 210,
  },
  {
    sectionSelector: "#process",
    headingSelector: "h3",
    cardSelector: ".process__card",
    titleSelector: "h4",
    descSelector: "p",
    headingLeadMs: 220,
    cardStaggerMs: 200,
  },
];

function collectTextSegments(el) {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
  const textNodes = [];
  let node;
  while ((node = walker.nextNode())) {
    if (node.nodeValue && node.nodeValue.length > 0) {
      textNodes.push(node);
    }
  }

  const segments = [];
  textNodes.forEach((tn) => {
    const raw = tn.nodeValue;
    const typedSpan = document.createElement("span");
    typedSpan.className = "tw-typed";
    typedSpan.setAttribute("aria-hidden", "true");

    const untypedSpan = document.createElement("span");
    untypedSpan.className = "tw-untyped";
    untypedSpan.setAttribute("aria-hidden", "true");
    untypedSpan.textContent = raw;

    const frag = document.createDocumentFragment();
    frag.appendChild(typedSpan);
    frag.appendChild(untypedSpan);
    tn.parentNode.replaceChild(frag, tn);

    segments.push({ typedSpan, untypedSpan, text: raw });
  });

  return segments;
}

export function attachSectionTypewriter() {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return () => {};
  }

  const reducedMotionQuery =
    typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-reduced-motion: reduce)")
      : null;

  if (reducedMotionQuery && reducedMotionQuery.matches) {
    return () => {};
  }

  if (typeof window.IntersectionObserver !== "function") {
    return () => {};
  }

  const activeTimers = new Set();
  const preparedRecords = [];
  let disposed = false;

  const addTimer = (fn, delay) => {
    const id = window.setTimeout(() => {
      activeTimers.delete(id);
      if (!disposed) fn();
    }, delay);
    activeTimers.add(id);
    return id;
  };

  const restoreElement = (rec) => {
    if (!rec || rec.restored) return;
    rec.restored = true;
    if (rec.cursor && rec.cursor.parentNode) {
      rec.cursor.parentNode.removeChild(rec.cursor);
    }
    rec.el.innerHTML = rec.originalHTML;
    rec.el.removeAttribute("aria-label");
    rec.el.removeAttribute("data-tw-state");
  };

  const restoreAll = () => {
    activeTimers.forEach((id) => window.clearTimeout(id));
    activeTimers.clear();
    preparedRecords.forEach(restoreElement);
  };

  const prepareElement = (el) => {
    if (!el) return null;
    const originalHTML = el.innerHTML;
    const fullText = (el.textContent || "").trim();
    if (!fullText) return null;

    try {
      const segments = collectTextSegments(el);
      const totalChars = segments.reduce((sum, s) => sum + s.text.length, 0);
      if (totalChars === 0) return null;

      el.setAttribute("aria-label", fullText);
      el.setAttribute("data-tw-state", "pending");

      const cursor = document.createElement("span");
      cursor.className = "tw-cursor";
      cursor.setAttribute("aria-hidden", "true");

      const rec = {
        el,
        originalHTML,
        segments,
        totalChars,
        cursor,
        restored: false,
      };
      preparedRecords.push(rec);
      return rec;
    } catch {
      el.innerHTML = originalHTML;
      el.removeAttribute("aria-label");
      return null;
    }
  };

  const typeRecord = (rec, charMs, { keepCursorAfterMs = 0, onComplete } = {}) => {
    if (!rec || rec.restored || disposed) {
      if (onComplete) onComplete();
      return;
    }

    rec.el.setAttribute("data-tw-state", "typing");

    let globalPos = 0;
    let segIdx = 0;
    let localPos = 0;

    const placeCursor = (seg) => {
      if (!seg || !seg.typedSpan.parentNode) return;
      if (rec.cursor.parentNode !== seg.typedSpan.parentNode || rec.cursor.previousSibling !== seg.typedSpan) {
        seg.typedSpan.parentNode.insertBefore(rec.cursor, seg.untypedSpan);
      }
    };

    const tick = () => {
      if (disposed || rec.restored) return;

      if (globalPos >= rec.totalChars) {
        rec.el.setAttribute("data-tw-state", "done");
        if (keepCursorAfterMs > 0) {
          addTimer(() => {
            restoreElement(rec);
          }, keepCursorAfterMs);
        } else {
          restoreElement(rec);
        }
        if (onComplete) onComplete();
        return;
      }

      while (
        segIdx < rec.segments.length &&
        localPos >= rec.segments[segIdx].text.length
      ) {
        segIdx++;
        localPos = 0;
      }

      if (segIdx >= rec.segments.length) {
        restoreElement(rec);
        if (onComplete) onComplete();
        return;
      }

      const seg = rec.segments[segIdx];
      localPos++;
      globalPos++;

      seg.typedSpan.textContent = seg.text.slice(0, localPos);
      seg.untypedSpan.textContent = seg.text.slice(localPos);
      placeCursor(seg);

      addTimer(tick, charMs);
    };

    placeCursor(rec.segments[0]);
    addTimer(tick, charMs);
  };

  const sectionPlans = [];

  SECTION_CONFIGS.forEach((cfg) => {
    const sectionEl = document.querySelector(cfg.sectionSelector);
    if (!sectionEl) return;

    const headingEl = sectionEl.querySelector(cfg.headingSelector);
    const headingRec = prepareElement(headingEl);

    const cardEls = Array.from(sectionEl.querySelectorAll(cfg.cardSelector));
    const cardRecs = cardEls.map((card) => ({
      titleRec: prepareElement(card.querySelector(cfg.titleSelector)),
      descRec: prepareElement(card.querySelector(cfg.descSelector)),
    }));

    sectionPlans.push({
      sectionEl,
      cfg,
      headingRec,
      cardRecs,
      started: false,
    });
  });

  if (sectionPlans.length === 0) {
    return () => {};
  }

  const startSection = (plan) => {
    if (plan.started || disposed) return;
    plan.started = true;

    try {
      if (plan.headingRec) {
        typeRecord(plan.headingRec, 24, { keepCursorAfterMs: 420 });
      }

      plan.cardRecs.forEach((cardPlan, idx) => {
        const startDelay = plan.cfg.headingLeadMs + idx * plan.cfg.cardStaggerMs;
        addTimer(() => {
          if (disposed) return;
          if (cardPlan.titleRec) {
            typeRecord(cardPlan.titleRec, 24, {
              keepCursorAfterMs: 0,
              onComplete: () => {
                if (cardPlan.descRec) {
                  addTimer(() => {
                    typeRecord(cardPlan.descRec, 21, {
                      keepCursorAfterMs: 380,
                    });
                  }, 55);
                }
              },
            });
          } else if (cardPlan.descRec) {
            typeRecord(cardPlan.descRec, 21, { keepCursorAfterMs: 380 });
          }
        }, startDelay);
      });
    } catch {
      restoreAll();
    }
  };

  const planBySection = new Map(sectionPlans.map((p) => [p.sectionEl, p]));

  const observer = new window.IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const rect = entry.boundingClientRect;
        const vh = window.innerHeight || document.documentElement.clientHeight;
        if (rect.top < vh - 40 && rect.bottom > 40) {
          const plan = planBySection.get(entry.target);
          observer.unobserve(entry.target);
          if (plan) startSection(plan);
        }
      });
    },
    {
      threshold: 0.01,
      rootMargin: "0px 0px -60px 0px",
    }
  );

  sectionPlans.forEach((plan) => {
    observer.observe(plan.sectionEl);
  });

  const onReducedMotionChange = (ev) => {
    if (ev.matches) {
      disposed = true;
      observer.disconnect();
      restoreAll();
    }
  };

  if (reducedMotionQuery && typeof reducedMotionQuery.addEventListener === "function") {
    reducedMotionQuery.addEventListener("change", onReducedMotionChange);
  }

  return () => {
    disposed = true;
    observer.disconnect();
    if (reducedMotionQuery && typeof reducedMotionQuery.removeEventListener === "function") {
      reducedMotionQuery.removeEventListener("change", onReducedMotionChange);
    }
    restoreAll();
  };
}
