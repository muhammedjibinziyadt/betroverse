export const HERO_ANIMATION_DEFAULTS = {
  enabled: true,
  initialDelay: 1.8,
  initialBrightness: 36,
  finalBrightness: 96,
  lampDuration: 1.4,
  glowIntensity: 80,
  glowSize: "medium",
  bgRevealDuration: 2.2,
  textRevealDelay: 1.9,
  textRevealDuration: 1.5,
  replayBehavior: "every-load",
};

const clampNum = (val, min, max, fallback) => {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n * 100) / 100));
};

export function sanitizeHeroAnimationSettings(input = {}) {
  const src = input && typeof input === "object" ? input : {};
  const allowedGlowSizes = new Set(["compact", "medium", "wide"]);
  const allowedReplay = new Set(["every-load", "once-per-session"]);

  return {
    enabled:
      typeof src.enabled === "boolean"
        ? src.enabled
        : HERO_ANIMATION_DEFAULTS.enabled,
    initialDelay: clampNum(
      src.initialDelay,
      0,
      8,
      HERO_ANIMATION_DEFAULTS.initialDelay
    ),
    initialBrightness: Math.round(
      clampNum(
        src.initialBrightness,
        15,
        85,
        HERO_ANIMATION_DEFAULTS.initialBrightness
      )
    ),
    finalBrightness: Math.round(
      clampNum(
        src.finalBrightness,
        60,
        125,
        HERO_ANIMATION_DEFAULTS.finalBrightness
      )
    ),
    lampDuration: clampNum(
      src.lampDuration,
      0.2,
      8,
      HERO_ANIMATION_DEFAULTS.lampDuration
    ),
    glowIntensity: Math.round(
      clampNum(
        src.glowIntensity,
        0,
        150,
        HERO_ANIMATION_DEFAULTS.glowIntensity
      )
    ),
    glowSize: allowedGlowSizes.has(src.glowSize)
      ? src.glowSize
      : HERO_ANIMATION_DEFAULTS.glowSize,
    bgRevealDuration: clampNum(
      src.bgRevealDuration,
      0.2,
      8,
      HERO_ANIMATION_DEFAULTS.bgRevealDuration
    ),
    textRevealDelay: clampNum(
      src.textRevealDelay,
      0,
      8,
      HERO_ANIMATION_DEFAULTS.textRevealDelay
    ),
    textRevealDuration: clampNum(
      src.textRevealDuration,
      0.2,
      6,
      HERO_ANIMATION_DEFAULTS.textRevealDuration
    ),
    replayBehavior: allowedReplay.has(src.replayBehavior)
      ? src.replayBehavior
      : HERO_ANIMATION_DEFAULTS.replayBehavior,
  };
}

export function getGlowSizeScale(glowSize) {
  if (glowSize === "compact") return 0.76;
  if (glowSize === "wide") return 1.28;
  return 1;
}
