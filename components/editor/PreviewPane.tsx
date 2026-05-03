"use client";

import { useEffect, useState } from "react";
import { useDebouncedCallback } from "use-debounce";
import { useEditorStore } from "@/stores/use-editor-store";

/**
 * Debounced iframe preview using /api/preview.
 */
export function PreviewPane() {
  const themeId = useEditorStore((s) => s.themeId);
  const siteTitle = useEditorStore((s) => s.siteTitle);
  const formData = useEditorStore((s) => s.formData);
  const [html, setHtml] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchPreview = useDebouncedCallback(async () => {
    if (!themeId) return;
    setLoading(true);
    try {
      const siteData: Record<string, unknown> = {
        ...formData,
        title: siteTitle,
      };
      const res = await fetch("/api/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ themeId, siteData }),
      });
      const data = (await res.json()) as { html?: string };
      if (data.html) setHtml(data.html);
    } finally {
      setLoading(false);
    }
  }, 500);

  useEffect(() => {
    void fetchPreview();
  }, [themeId, formData, siteTitle, fetchPreview]);

  return (
    <div className="relative h-[min(70vh,800px)] overflow-hidden rounded-lg border border-border bg-muted/30">
      {loading && (
        <div className="text-muted-foreground absolute right-2 top-2 z-10 text-xs">
          Updating…
        </div>
      )}
      <iframe
        title="Preview"
        className="size-full border-0"
        sandbox="allow-scripts allow-same-origin"
        srcDoc={html}
      />
    </div>
  );
}
