"use client";

import { useState } from "react";
import { toast } from "sonner";
import { ExternalLink, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PreviewPane } from "@/components/editor/PreviewPane";
import { useEditorStore } from "@/stores/use-editor-store";

/**
 * Final review + publish to Vercel (when configured).
 */
export default function EditorPublishPage() {
  const hydrated = useEditorStore((s) => s.hydrated);
  const siteId = useEditorStore((s) => s.siteId);
  const slug = useEditorStore((s) => s.slug);
  const [busy, setBusy] = useState(false);
  const [lastUrl, setLastUrl] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function publish() {
    if (!siteId || !hydrated) return;
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch("/api/deploy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ siteId }),
      });
      const data = (await res.json()) as {
        deployUrl?: string;
        skipped?: boolean;
        message?: string;
        error?: string;
      };
      if (!res.ok) {
        toast.error(data.error ?? "Deploy failed");
        return;
      }
      if (data.skipped) {
        setMessage(data.message ?? "Deploy skipped");
        toast.info(data.message ?? "Configure VERCEL_TOKEN to publish");
        return;
      }
      if (data.deployUrl) {
        setLastUrl(data.deployUrl);
        toast.success("Published");
      }
    } finally {
      setBusy(false);
    }
  }

  if (!hydrated) {
    return (
      <div className="text-muted-foreground p-6 text-sm">Loading…</div>
    );
  }

  return (
    <div className="space-y-6 p-4 lg:p-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Publish</h1>
        <p className="text-muted-foreground text-sm">
          Subdomain will be{" "}
          <span className="text-foreground font-mono">{slug}.siteforge.app</span> once DNS is
          configured. Vercel deployment uses your API token.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Go live</CardTitle>
            <CardDescription>
              Renders static HTML and pushes to Vercel when{" "}
              <code className="text-foreground">VERCEL_TOKEN</code> is set.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button type="button" disabled={busy || !siteId} onClick={() => void publish()}>
              {busy ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  Publishing…
                </>
              ) : (
                "Publish now"
              )}
            </Button>
            {message && (
              <p className="text-muted-foreground text-sm">{message}</p>
            )}
            {lastUrl && (
              <a
                href={lastUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary inline-flex items-center gap-1 text-sm font-medium"
              >
                Open deployment <ExternalLink className="size-3.5" />
              </a>
            )}
          </CardContent>
        </Card>
        <div>
          <p className="text-muted-foreground mb-2 text-xs">Preview</p>
          <PreviewPane />
        </div>
      </div>
    </div>
  );
}
