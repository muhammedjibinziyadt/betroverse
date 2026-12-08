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
      let wobbleZ = 0;
      let wobbleRx = 0;
      if (state.wobbleStartTime > 0) {
        const elapsed = (now - state.wobbleStartTime) / 1000;
        if (elapsed < 0.55) {
          const decay = Math.exp(-elapsed * 6.5);
          wobbleZ = Math.sin(elapsed * 28) * decay * state.wobbleAmp;
          wobbleRx =
            Math.sin(elapsed * 22 + 0.7) * decay * (state.wobbleAmp * 0.75);
        } else {
          state.wobbleStartTime = 0;
        }
      }

      const ease = state.active ? 0.2 : 0.14;
      state.rx += (state.targetRx - state.rx) * ease;
      state.ry += (state.targetRy - state.ry) * ease;
      state.lift += (state.targetLift - state.lift) * ease;
      state.scale += (state.targetScale - state.scale) * ease;

      const totalRx = state.rx + wobbleRx;
      card.style.transform = `perspective(950px) translateY(${state.lift.toFixed(
        2
      )}px) rotateX(${totalRx.toFixed(2)}deg) rotateY(${state.ry.toFixed(
        2
      )}deg) rotateZ(${wobbleZ.toFixed(2)}deg) scale(${state.scale.toFixed(
        4
      )})`;

      const settled =
        !state.active &&
        state.wobbleStartTime === 0 &&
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
      state.targetLift = -6;
      state.targetScale = 1.018;
      state.wobbleStartTime = performance.now();
      state.wobbleAmp = 2.2;
      computeTilt(e.clientX, e.clientY, 8.5);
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
      state.targetLift = -6;
      state.targetScale = 1.018;
      computeTilt(e.clientX, e.clientY, 8.5);
      startLoop();
    };

    const onPointerLeave = (e) => {
      if (e.pointerType === "touch") return;
      resetTargets();
      startLoop();
    };

    const onPointerDown = (e) => {
      if (e.pointerType !== "touch") return;
      clearTapTimer();
      card.style.transition = "";
      card.style.willChange = "transform";
      state.touchStart = { x: e.clientX, y: e.clientY, moved: false };
      state.active = true;
      state.targetLift = -2;
      state.targetScale = 0.985;
      computeTilt(e.clientX, e.clientY, 5);
      card.classList.add("is-tilt-active");
      startLoop();
    };

    const onPointerUp = (e) => {
      if (e.pointerType !== "touch") return;
      const wasTap = state.touchStart && !state.touchStart.moved;
      state.touchStart = null;
      if (!wasTap) {
        resetTargets();
        startLoop();
        return;
      }
      state.active = true;
      state.targetLift = -5;
      state.targetScale = 1.015;
      state.wobbleStartTime = performance.now();
      state.wobbleAmp = 2.4;
      computeTilt(e.clientX, e.clientY, 6);
      card.classList.add("is-tilt-active");
      startLoop();

      clearTapTimer();
      state.tapResetTimer = setTimeout(() => {
        resetTargets();
        startLoop();
      }, 280);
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
