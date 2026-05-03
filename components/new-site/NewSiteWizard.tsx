"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ThemeGrid } from "@/components/theme-picker/ThemeGrid";
import type { ThemeRow } from "@/components/theme-picker/ThemeCard";
import type { SiteType } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * Site type → theme pick → slug → create site and open editor.
 */
export function NewSiteWizard() {
  const router = useRouter();
  const [siteType, setSiteType] = useState<SiteType>("portfolio");
  const [themes, setThemes] = useState<ThemeRow[]>([]);
  const [themeId, setThemeId] = useState<string | null>(null);
  const [slug, setSlug] = useState("");
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    void (async () => {
      const res = await fetch("/api/themes");
      const data = (await res.json()) as { themes?: ThemeRow[] };
      setThemes(data.themes ?? []);
    })();
  }, []);

  const filtered = useMemo(() => {
    return themes.filter(
      (t) => t.site_type === siteType || t.site_type === "both",
    );
  }, [themes, siteType]);

  async function createSite() {
    if (!themeId) {
      toast.error("Choose a theme");
      return;
    }
    const s = slug.trim().toLowerCase();
    if (!s) {
      toast.error("Enter a URL slug");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/sites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          themeId,
          siteType,
          slug: s,
          title: title.trim() || s,
        }),
      });
      const data = (await res.json()) as { site?: { id: string }; error?: unknown };
      if (!res.ok) {
        const msg =
          typeof data.error === "string"
            ? data.error
            : JSON.stringify(data.error ?? "Failed");
        toast.error(msg);
        return;
      }
      if (data.site?.id) {
        toast.success("Site created");
        router.push(`/editor/${data.site.id}/content`);
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <h2 className="text-lg font-medium">1. Site type</h2>
        <p className="text-muted-foreground mb-3 text-sm">Portfolio or company branding.</p>
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["portfolio", "Portfolio"],
              ["company", "Company"],
            ] as const
          ).map(([id, label]) => (
            <Button
              key={id}
              type="button"
              variant={siteType === id ? "default" : "outline"}
              onClick={() => {
                setSiteType(id);
                setThemeId(null);
              }}
            >
              {label}
            </Button>
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-lg font-medium">2. Theme</h2>
        <p className="text-muted-foreground mb-3 text-sm">
          Themes with on-disk templates only. Pro themes may require a paid plan later.
        </p>
        <ThemeGrid themes={filtered} selectedId={themeId} onSelect={setThemeId} />
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-medium">3. URL & title</h2>
        <p className="text-muted-foreground text-sm">
          Subdomain preview:{" "}
          <span className="text-foreground font-mono">
            {slug.trim() || "your-name"}.siteforge.app
          </span>
        </p>
        <div className="grid max-w-md gap-4">
          <div className="space-y-2">
            <Label htmlFor="slug">Slug (letters, numbers, hyphens)</Label>
            <Input
              id="slug"
              value={slug}
              onChange={(e) =>
                setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))
              }
              placeholder="alex-dev"
              autoComplete="off"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="title">Site title (optional)</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Alex — Portfolio"
            />
          </div>
        </div>
      </div>

      <Button
        type="button"
        size="lg"
        disabled={loading}
        className={cn("w-full max-w-md")}
        onClick={() => void createSite()}
      >
        {loading ? "Creating…" : "Create site & edit"}
      </Button>
    </div>
  );
}
