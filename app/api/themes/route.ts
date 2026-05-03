import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { themeExistsOnDisk } from "@/lib/themes/loader";

/**
 * Lists themes available in the database that also have on-disk templates.
 */
export async function GET() {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("themes")
      .select("id, name, description, site_type, is_pro, sort_order, preview_image_url")
      .order("sort_order", { ascending: true });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const rows = (data ?? []).filter((t) => themeExistsOnDisk(t.id));
    return NextResponse.json({ themes: rows });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to load themes" }, { status: 500 });
  }
}
