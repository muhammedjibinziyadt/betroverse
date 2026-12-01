import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import {
  getAllProjects,
  upsertProject,
  updateProjectsOrder,
} from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const includeDrafts = searchParams.get("includeDrafts") === "true";
    const projects = await getAllProjects({ includeDrafts });
    return NextResponse.json(
      { projects, count: projects.length },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
        },
      }
    );
  } catch (err) {
    console.error("[API /portfolio GET] Error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to fetch projects" },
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
    const saved = await upsertProject(body);
    return NextResponse.json({ success: true, data: saved });
  } catch (err) {
    console.error("[API /portfolio POST] Error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to save case study" },
      { status: 500 }
    );
  }
}

export async function PUT(req) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const ids = Array.isArray(body.orderedIds)
      ? body.orderedIds.filter(Boolean)
      : Array.isArray(body.projects)
      ? body.projects.map((p) => p.id).filter(Boolean)
      : null;

    if (!ids || ids.length === 0) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    const result = await updateProjectsOrder(ids);
    return NextResponse.json({
      success: true,
      orderedIds: ids,
      ...result,
    });
  } catch (err) {
    console.error("[API /portfolio PUT] Error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to update project order" },
      { status: 500 }
    );
  }
}
