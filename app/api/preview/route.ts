import { NextResponse } from "next/server";
import { renderThemeHtml } from "@/lib/themes/renderer";
import { themeExistsOnDisk } from "@/lib/themes/loader";

/**
 * Server-renders theme HTML for the live preview iframe.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const themeId = body.themeId as string | undefined;
    const siteData = (body.siteData ?? {}) as Record<string, unknown>;

    if (!themeId || typeof themeId !== "string") {
      return NextResponse.json({ error: "themeId is required" }, { status: 400 });
    }

    if (!themeExistsOnDisk(themeId)) {
      return NextResponse.json({ error: "Unknown theme" }, { status: 404 });
    }

    const html = renderThemeHtml(themeId, siteData);
    return NextResponse.json({ html });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Preview failed" }, { status: 500 });
  }
}
