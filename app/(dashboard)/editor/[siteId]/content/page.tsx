"use client";

import { useEffect } from "react";
import { useDebouncedCallback } from "use-debounce";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PreviewPane } from "@/components/editor/PreviewPane";
import { StepWizard } from "@/components/editor/StepWizard";
import { useThemeSchema } from "@/components/editor/editor-context";
import { useEditorStore } from "@/stores/use-editor-store";

/**
 * Multi-section form + live preview (debounced save).
 */
export default function EditorContentPage() {
  const schema = useThemeSchema();
  const hydrated = useEditorStore((s) => s.hydrated);
  const siteId = useEditorStore((s) => s.siteId);
  const siteTitle = useEditorStore((s) => s.siteTitle);
  const setSiteTitle = useEditorStore((s) => s.setSiteTitle);
  const formData = useEditorStore((s) => s.formData);

  const save = useDebouncedCallback(async () => {
    const { siteId: id, siteTitle: t, formData: fd } = useEditorStore.getState();
    if (!id) return;
    await fetch(`/api/sites/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: t,
        content: fd as Record<string, unknown>,
      }),
    });
  }, 1200);

  useEffect(() => {
    void save();
  }, [formData, siteTitle, save]);

  if (!hydrated || !siteId) {
    return (
      <div className="text-muted-foreground p-6 text-sm">Loading editor…</div>
    );
  }

  return (
    <div className="grid min-h-0 gap-8 p-4 lg:grid-cols-2 lg:gap-6 lg:p-6">
      <div className="min-h-0 space-y-6">
        <div className="space-y-2">
          <Label htmlFor="site-title">Site title</Label>
          <Input
            id="site-title"
            value={siteTitle}
            onChange={(e) => setSiteTitle(e.target.value)}
            placeholder="Shown in browser tab and templates"
          />
        </div>
        <StepWizard schema={schema} siteId={siteId} />
      </div>
      <div className="min-h-0 lg:sticky lg:top-0 lg:self-start">
        <p className="text-muted-foreground mb-2 text-xs">Live preview</p>
        <PreviewPane />
      </div>
    </div>
  );
}
