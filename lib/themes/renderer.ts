import Handlebars from "handlebars";
import { loadThemeAssets } from "@/lib/themes/loader";

const compiled = new Map<string, Handlebars.TemplateDelegate>();

function registerHelpers() {
  Handlebars.registerHelper(
    "splitList",
    (value: string | undefined) => {
      if (!value || typeof value !== "string") return [];
      return value
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    },
  );
  Handlebars.registerHelper("year", () => new Date().getFullYear());
}

registerHelpers();

/**
 * Renders a theme template with the given site content object (section keys at top level).
 */
export function renderThemeHtml(themeId: string, siteData: Record<string, unknown>): string {
  const { template, css } = loadThemeAssets(themeId);
  let tpl = compiled.get(themeId);
  if (!tpl) {
    tpl = Handlebars.compile(template);
    compiled.set(themeId, tpl);
  }
  const body = tpl(siteData);
  const pageTitle = previewTitle(siteData);
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(pageTitle)}</title>
  <style>${css}</style>
</head>
<body>
${body}
</body>
</html>`;
}

function previewTitle(siteData: Record<string, unknown>): string {
  if (typeof siteData.title === "string" && siteData.title.trim()) {
    return siteData.title;
  }
  const hero = siteData.hero as Record<string, string> | undefined;
  if (hero?.name) return hero.name;
  if (hero?.companyName) return hero.companyName;
  return "Preview";
}

function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
