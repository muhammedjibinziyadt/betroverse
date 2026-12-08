/**
 * Interactive 3D pointer-tracking tilt + spring wobble controller
 * scoped to Service Cards (#services .room__card) and Process Cards (#process .process__card).
 */
export function attachInteractiveCardTilt(
  selector = "#services .room__card, #process .process__card"
) {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return () => {};
  }

  if (
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return () => {};
  }

  const cards = Array.from(document.querySelectorAll(selector));
  if (cards.length === 0) {
    return () => {};
  }

  const cleanups = cards.map((card) => {
    const state = {
      active: false,
      rx: 0,
      ry: 0,
      lift: 0,
      scale: 1,
      targetRx: 0,
      targetRy: 0,
      targetLift: 0,
      targetScale: 1,
      wobbleStartTime: 0,
      wobbleAmp: 0,
      rafId: null,
      tapResetTimer: null,
      touchStart: null,
    };

    const clearTapTimer = () => {
      if (state.tapResetTimer !== null) {
        clearTimeout(state.tapResetTimer);
        state.tapResetTimer = null;
      }
    };

    const resetTargets = () => {
      state.active = false;
      state.targetRx = 0;
      state.targetRy = 0;
      state.targetLift = 0;
      state.targetScale = 1;
      card.classList.remove("is-tilt-active");
    };

    const step = (now) => {
      const ease = state.active ? 0.18 : 0.14;
      state.rx += (state.targetRx - state.rx) * ease;
      state.ry += (state.targetRy - state.ry) * ease;
      state.lift += (state.targetLift - state.lift) * ease;
      state.scale += (state.targetScale - state.scale) * ease;

      card.style.transform = `perspective(950px) translateY(${state.lift.toFixed(
        2
      )}px) rotateX(${state.rx.toFixed(2)}deg) rotateY(${state.ry.toFixed(
        2
      )}deg) scale(${state.scale.toFixed(4)})`;

      const settled =
        !state.active &&
        Math.abs(state.rx) < 0.02 &&
        Math.abs(state.ry) < 0.02 &&
        Math.abs(state.lift) < 0.05 &&
        Math.abs(state.scale - 1) < 0.0005;

      if (settled) {
        card.style.transform = "";
        card.style.willChange = "";
        state.rx = 0;
        state.ry = 0;
        state.lift = 0;
        state.scale = 1;
        state.rafId = null;
        return;
      }

      state.rafId = window.requestAnimationFrame(step);
    };

    const startLoop = () => {
      if (state.rafId === null) {
        state.rafId = window.requestAnimationFrame(step);
      }
    };

    const computeTilt = (clientX, clientY, maxTilt) => {
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = Math.max(
        -1,
        Math.min(1, ((clientX - rect.left) / rect.width) * 2 - 1)
      );
      const ny = Math.max(
        -1,
        Math.min(1, ((clientY - rect.top) / rect.height) * 2 - 1)
      );
      state.targetRx = -ny * maxTilt;
      state.targetRy = nx * maxTilt;
    };

    const onPointerEnter = (e) => {
      if (e.pointerType === "touch") return;
      clearTapTimer();
      // Clear any leftover ScrollReveal inline transition that would delay pointer tilt
      card.style.transition = "";
      card.style.willChange = "transform";
      card.classList.add("is-tilt-active");
      state.active = true;
      state.targetLift = -5;
      state.targetScale = 1.01;
      computeTilt(e.clientX, e.clientY, 2.4);
      startLoop();
    };

    const onPointerMove = (e) => {
      if (e.pointerType === "touch") {
        if (state.touchStart && !state.touchStart.moved) {
          const dist = Math.hypot(
            e.clientX - state.touchStart.x,
            e.clientY - state.touchStart.y
          );
          if (dist > 10) {
            state.touchStart.moved = true;
            clearTapTimer();
            resetTargets();
            startLoop();
          }
        }
        return;
      }

      if (!state.active) {
        card.style.transition = "";
        card.style.willChange = "transform";
        card.classList.add("is-tilt-active");
        state.active = true;
      }
      state.targetLift = -5;
      state.targetScale = 1.01;
      computeTilt(e.clientX, e.clientY, 2.4);
      startLoop();
    };

    const onPointerLeave = (e) => {
      if (e.pointerType === "touch") return;
      resetTargets();
      startLoop();
    };

    const onPointerDown = (e) => {
      if (e.pointerType !== "touch") {
        state.targetLift = -1;
        state.targetScale = 0.985;
        startLoop();
        return;
      }
      clearTapTimer();
      card.style.transition = "";
      card.style.willChange = "transform";
      state.touchStart = { x: e.clientX, y: e.clientY, moved: false };
      state.active = true;
      state.targetLift = -1;
      state.targetScale = 0.985;
      computeTilt(e.clientX, e.clientY, 1.5);
      card.classList.add("is-tilt-active");
      startLoop();
    };

    const onPointerUp = (e) => {
      if (e.pointerType !== "touch") {
        if (state.active) {
          state.targetLift = -5;
          state.targetScale = 1.01;
          startLoop();
        }
        return;
      }
      const wasTap = state.touchStart && !state.touchStart.moved;
      state.touchStart = null;
      if (!wasTap) {
        resetTargets();
        startLoop();
        return;
      }
      state.active = true;
      state.targetLift = -3;
      state.targetScale = 1.008;
      computeTilt(e.clientX, e.clientY, 1.5);
      card.classList.add("is-tilt-active");
      startLoop();

      clearTapTimer();
      state.tapResetTimer = setTimeout(() => {
        resetTargets();
        startLoop();
      }, 220);
    };

    const onPointerCancel = () => {
      state.touchStart = null;
      clearTapTimer();
      resetTargets();
      startLoop();
    };

    card.addEventListener("pointerenter", onPointerEnter);
    card.addEventListener("pointermove", onPointerMove);
    card.addEventListener("pointerleave", onPointerLeave);
    card.addEventListener("pointerdown", onPointerDown, { passive: true });
    card.addEventListener("pointerup", onPointerUp, { passive: true });
    card.addEventListener("pointercancel", onPointerCancel, { passive: true });

    return () => {
      clearTapTimer();
      if (state.rafId !== null) {
        window.cancelAnimationFrame(state.rafId);
        state.rafId = null;
      }
      card.removeEventListener("pointerenter", onPointerEnter);
      card.removeEventListener("pointermove", onPointerMove);
      card.removeEventListener("pointerleave", onPointerLeave);
      card.removeEventListener("pointerdown", onPointerDown);
      card.removeEventListener("pointerup", onPointerUp);
      card.removeEventListener("pointercancel", onPointerCancel);
      card.classList.remove("is-tilt-active");
      card.style.transform = "";
      card.style.willChange = "";
    };
  });

  return () => {
    cleanups.forEach((fn) => fn());
  };
}
