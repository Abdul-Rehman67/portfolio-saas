import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { mergeContentWithDefaults } from "@/lib/content-defaults";
import { EditorProvider } from "@/components/editor/editor-context";
import { EditorNav } from "@/components/editor/EditorNav";
import { loadThemeSchema, themeExistsOnDisk } from "@/lib/themes/loader";

export default async function EditorLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ siteId: string }>;
}) {
  const { siteId } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    notFound();
  }

  const { data: site, error } = await supabase
    .from("sites")
    .select("*")
    .eq("id", siteId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error || !site) {
    notFound();
  }

  if (!themeExistsOnDisk(site.theme_id as string)) {
    notFound();
  }

  const schema = loadThemeSchema(site.theme_id as string);
  const merged = mergeContentWithDefaults(
    schema,
    site.content as Record<string, unknown>,
  );

  return (
    <EditorProvider
      siteId={site.id}
      themeId={site.theme_id as string}
      slug={site.slug as string}
      title={(site.title as string) ?? (site.slug as string)}
      initialContent={merged}
      schema={schema}
    >
      <div className="flex min-h-0 min-h-[calc(100vh-8rem)] flex-1 flex-col">
        <EditorNav siteId={site.id} />
        <div className="min-h-0 flex-1 overflow-auto">{children}</div>
      </div>
    </EditorProvider>
  );
}
