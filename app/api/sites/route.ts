import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { defaultContentFromSchema } from "@/lib/content-defaults";
import { loadThemeSchema, themeExistsOnDisk } from "@/lib/themes/loader";

const createBody = z.object({
  themeId: z.string().min(1),
  siteType: z.enum(["portfolio", "company"]),
  slug: z
    .string()
    .regex(/^[a-z0-9](?:[a-z0-9-]{0,38}[a-z0-9])?$/, "Invalid subdomain slug"),
  title: z.string().min(1).max(120).optional(),
});

/**
 * Lists the current user's sites (GET) or creates a site (POST).
 */
export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data, error } = await supabase
      .from("sites")
      .select("*")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ sites: data ?? [] });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to list sites" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const json = await request.json();
    const parsed = createBody.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.flatten().fieldErrors },
        { status: 400 },
      );
    }

    const { themeId, siteType, slug, title } = parsed.data;

    if (!themeExistsOnDisk(themeId)) {
      return NextResponse.json({ error: "Theme not available" }, { status: 400 });
    }

    const schema = loadThemeSchema(themeId);
    if (schema.siteType !== siteType) {
      return NextResponse.json(
        { error: "Theme does not match site type" },
        { status: 400 },
      );
    }

    const { data: themeRow, error: themeErr } = await supabase
      .from("themes")
      .select("id, site_type")
      .eq("id", themeId)
      .maybeSingle();

    if (themeErr || !themeRow) {
      return NextResponse.json({ error: "Theme not found" }, { status: 400 });
    }

    const tt = themeRow.site_type as string;
    if (tt !== "both" && tt !== siteType) {
      return NextResponse.json(
        { error: "Theme not valid for this site type" },
        { status: 400 },
      );
    }

    const content = defaultContentFromSchema(schema);
    const { data: site, error: insertErr } = await supabase
      .from("sites")
      .insert({
        user_id: user.id,
        theme_id: themeId,
        slug,
        site_type: siteType,
        title: title ?? slug,
        content,
        deploy_status: "draft",
      })
      .select("*")
      .single();

    if (insertErr) {
      if (insertErr.code === "23505") {
        return NextResponse.json(
          { error: "That URL slug is already taken for your account" },
          { status: 409 },
        );
      }
      return NextResponse.json({ error: insertErr.message }, { status: 500 });
    }

    return NextResponse.json({ site });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to create site" }, { status: 500 });
  }
}
