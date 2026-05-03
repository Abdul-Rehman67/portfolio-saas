"use client";

import { Loader2, Sparkles } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

type AiCopyButtonProps = {
  aiHint: string;
  context?: string;
  onGenerated: (text: string) => void;
};

/**
 * Calls the AI copy API and fills the target field via onGenerated.
 */
export function AiCopyButton({ aiHint, context, onGenerated }: AiCopyButtonProps) {
  const [loading, setLoading] = useState(false);

  async function run() {
    setLoading(true);
    try {
      const res = await fetch("/api/ai/copy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ aiHint, context }),
      });
      const data = (await res.json()) as { text?: string; error?: string };
      if (!res.ok) {
        toast.error(data.error ?? "AI request failed");
        return;
      }
      if (data.text) {
        onGenerated(data.text);
        toast.success("Inserted AI draft");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className="shrink-0 gap-1"
      disabled={loading}
      onClick={() => void run()}
    >
      {loading ? (
        <Loader2 className="size-3.5 animate-spin" />
      ) : (
        <Sparkles className="size-3.5" />
      )}
      AI
    </Button>
  );
}
