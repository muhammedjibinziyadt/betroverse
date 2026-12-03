import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import {
  getHeroAnimationSettings,
  saveHeroAnimationSettings,
} from "@/lib/db";
import {
  HERO_ANIMATION_DEFAULTS,
  sanitizeHeroAnimationSettings,
} from "@/lib/heroAnimation";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const settings = await getHeroAnimationSettings();
    return NextResponse.json({
      success: true,
      settings,
    });
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        settings: HERO_ANIMATION_DEFAULTS,
        error: err.message || "Failed to load hero animation settings",
      },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const rawSettings = body?.reset
      ? HERO_ANIMATION_DEFAULTS
      : body?.settings || body;
    const sanitized = sanitizeHeroAnimationSettings(rawSettings);
    const saved = await saveHeroAnimationSettings(sanitized);
    return NextResponse.json({
      success: true,
      settings: saved,
    });
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        error: err.message || "Failed to save hero animation settings",
      },
      { status: 500 }
    );
  }
}
