"use client";

import { createContext, useContext, useLayoutEffect } from "react";
import type { ThemeSchema } from "@/lib/themes/schema-types";
import { useEditorStore } from "@/stores/use-editor-store";

const SchemaContext = createContext<ThemeSchema | null>(null);

export function useThemeSchema(): ThemeSchema {
  const s = useContext(SchemaContext);
  if (!s) throw new Error("useThemeSchema must be used under EditorProvider");
  return s;
}

type EditorProviderProps = {
  siteId: string;
  themeId: string;
  slug: string;
  title: string;
  initialContent: Record<string, unknown>;
  schema: ThemeSchema;
  children: React.ReactNode;
};

/**
 * Hydrates the editor store and exposes the active theme schema.
 */
export function EditorProvider({
  siteId,
  themeId,
  slug,
  title,
  initialContent,
  schema,
  children,
}: EditorProviderProps) {
  const init = useEditorStore((s) => s.init);
  const reset = useEditorStore((s) => s.reset);

  useLayoutEffect(() => {
    init({ siteId, themeId, title, slug, content: initialContent });
    return () => reset();
    // Only re-init when editing a different site (avoid wiping edits on parent re-render).
    // eslint-disable-next-line react-hooks/exhaustive-deps -- themeId/title/slug/content follow siteId
  }, [siteId]);

  return (
    <SchemaContext.Provider value={schema}>{children}</SchemaContext.Provider>
  );
}
