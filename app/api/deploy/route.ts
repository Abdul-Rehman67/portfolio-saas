import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { mergeContentWithDefaults } from "@/lib/content-defaults";
import { loadThemeSchema } from "@/lib/themes/loader";
import { renderThemeHtml } from "@/lib/themes/renderer";
import { deployStaticSite } from "@/lib/vercel/deploy";

const bodySchema = z.object({
  siteId: z.string().uuid(),
});

/**
 * Renders the site to HTML and deploys to Vercel (when configured).
 */
export async function POST(request: Request) {
  let rollbackSiteId: string | null = null;

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const json = await request.json();
    const parsed = bodySchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid body" }, { status: 400 });
    }

    const { siteId } = parsed.data;
    rollbackSiteId = siteId;

    const { data: site, error: loadErr } = await supabase
      .from("sites")
      .select("*")
      .eq("id", siteId)
      .eq("user_id", user.id)
      .maybeSingle();

    if (loadErr || !site) {
      return NextResponse.json({ error: "Site not found" }, { status: 404 });
    }

    await supabase
      .from("sites")
      .update({ deploy_status: "building" })
      .eq("id", siteId);

    const schema = loadThemeSchema(site.theme_id as string);
    const content = mergeContentWithDefaults(
      schema,
      site.content as Record<string, unknown>,
    );

    const siteData: Record<string, unknown> = {
      ...content,
      title: site.title,
    };

    const html = renderThemeHtml(site.theme_id as string, siteData);

    if (!process.env.VERCEL_TOKEN) {
      await supabase
        .from("sites")
        .update({
          deploy_status: "draft",
        })
        .eq("id", siteId);

      return NextResponse.json({
        skipped: true,
        message:
          "VERCEL_TOKEN is not set. Add it to `.env.local` to publish to Vercel.",
        htmlLength: html.length,
      });
    }

    const deploymentName = `sf-${site.slug as string}`.slice(0, 48);
    const result = await deployStaticSite({
      deploymentName,
      html,
    });

    const deployUrl = result.url ?? `https://${deploymentName}.vercel.app`;

    await supabase
      .from("sites")
      .update({
        deploy_status: "live",
        deploy_url: deployUrl,
        vercel_deployment_id: result.id,
      })
      .eq("id", siteId);

    return NextResponse.json({
      deployUrl,
      deploymentId: result.id,
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Deploy failed";
    console.error(e);

    if (rollbackSiteId) {
      const supabase = await createClient();
      await supabase
        .from("sites")
        .update({ deploy_status: "error" })
        .eq("id", rollbackSiteId);
    }

    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
