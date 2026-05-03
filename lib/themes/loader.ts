import fs from "fs";
import path from "node:path";
import type { ThemeSchema } from "@/lib/themes/schema-types";

/**
 * Absolute path to a theme folder under /themes.
 */
export function getThemeDir(themeId: string): string {
  return path.join(process.cwd(), "themes", themeId);
}

/**
 * Returns true if the theme exists on disk (has schema.json).
 */
export function themeExistsOnDisk(themeId: string): boolean {
  try {
    return fs.existsSync(path.join(getThemeDir(themeId), "schema.json"));
  } catch {
    return false;
  }
}

/**
 * Loads and parses schema.json for a theme.
 */
export function loadThemeSchema(themeId: string): ThemeSchema {
  const filePath = path.join(getThemeDir(themeId), "schema.json");
  const raw = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(raw) as ThemeSchema;
}

/**
 * Reads template and stylesheet source for server-side rendering.
 */
export function loadThemeAssets(themeId: string): { template: string; css: string } {
  const dir = getThemeDir(themeId);
  const template = fs.readFileSync(path.join(dir, "index.hbs"), "utf-8");
  const css = fs.readFileSync(path.join(dir, "style.css"), "utf-8");
  return { template, css };
}
