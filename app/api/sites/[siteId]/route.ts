import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const patchBody = z.object({
  title: z.string().min(1).max(120).optional(),
  content: z.any().optional(),
  deploy_status: z.enum(["draft", "building", "live", "error"]).optional(),
  deploy_url: z.union([z.string().url(), z.null()]).optional(),
  vercel_deployment_id: z.union([z.string(), z.null()]).optional(),
});

type RouteContext = { params: Promise<{ siteId: string }> };

/**
 * Fetches or updates a single site owned by the current user.
 */
export async function GET(_request: Request, context: RouteContext) {
  try {
    const { siteId } = await context.params;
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
      .eq("id", siteId)
      .eq("user_id", user.id)
      .maybeSingle();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    if (!data) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    return NextResponse.json({ site: data });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to load site" }, { status: 500 });
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { siteId } = await context.params;
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const json = await request.json();
    const parsed = patchBody.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.flatten().fieldErrors },
        { status: 400 },
      );
    }

    const updates: Record<string, unknown> = { ...parsed.data };

    const { data, error } = await supabase
      .from("sites")
      .update(updates)
      .eq("id", siteId)
      .eq("user_id", user.id)
      .select("*")
      .maybeSingle();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    if (!data) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    return NextResponse.json({ site: data });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to update site" }, { status: 500 });
  }
}
