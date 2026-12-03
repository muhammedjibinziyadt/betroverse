import { NextResponse } from "next/server";
import { getMediaById } from "@/lib/db";

function resolveMimeType(asset, rawId) {
  const stored = (asset?.mimeType || "").trim().toLowerCase();
  if (stored && stored !== "application/octet-stream") {
    return stored;
  }
  const ref = (asset?.filename || rawId || "").split("?")[0].toLowerCase();
  if (ref.endsWith(".svg")) return "image/svg+xml";
  if (ref.endsWith(".webp")) return "image/webp";
  if (ref.endsWith(".jpg") || ref.endsWith(".jpeg")) return "image/jpeg";
  if (ref.endsWith(".gif")) return "image/gif";
  if (ref.endsWith(".png")) return "image/png";
  if (ref.endsWith(".pdf")) return "application/pdf";
  return "image/png";
}

export async function GET(req, context) {
  try {
    const params = await context.params;
    const rawId = Array.isArray(params.id) ? params.id.join("/") : params.id;
    const asset = await getMediaById(rawId);
    if (!asset) {
      return new NextResponse("Not Found", { status: 404 });
    }

    if (asset.cloudinaryUrl && asset.cloudinaryUrl.startsWith("http")) {
      let targetUrl = asset.cloudinaryUrl;
      if (
        targetUrl.split("?")[0].toLowerCase().endsWith(".svg") &&
        targetUrl.includes("/image/upload/f_auto,q_auto/")
      ) {
        targetUrl = targetUrl.replace("/image/upload/f_auto,q_auto/", "/image/upload/");
      }
      return NextResponse.redirect(targetUrl, 302);
    }

    if (!asset.base64Data) {
      return new NextResponse("Not Found", { status: 404 });
    }

    const rawBase64 = asset.base64Data.replace(/^data:[^;]+;base64,/, "");
    const buffer = Buffer.from(rawBase64, "base64");
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": resolveMimeType(asset, rawId),
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (err) {
    return new NextResponse("Error", { status: 500 });
  }
}
