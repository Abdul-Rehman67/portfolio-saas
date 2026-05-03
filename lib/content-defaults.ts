import type { FieldDef, SectionDef, ThemeSchema } from "@/lib/themes/schema-types";

function defaultForField(field: FieldDef): unknown {
  if (field.type === "repeatable") {
    return [];
  }
  return "";
}

function sectionDefaults(section: SectionDef): Record<string, unknown> {
  const o: Record<string, unknown> = {};
  for (const f of section.fields) {
    o[f.id] = defaultForField(f);
  }
  return o;
}

/**
 * Builds empty content object matching a theme schema (for new sites).
 */
export function defaultContentFromSchema(schema: ThemeSchema): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const section of schema.sections) {
    out[section.id] = sectionDefaults(section);
  }
  return out;
}

/**
 * Deep merges saved content over defaults so new schema fields get defaults.
 */
export function mergeContentWithDefaults(
  schema: ThemeSchema,
  saved: Record<string, unknown> | null,
): Record<string, unknown> {
  const base = defaultContentFromSchema(schema);
  if (!saved) return base;
  for (const section of schema.sections) {
    const def = base[section.id] as Record<string, unknown>;
    const cur = saved[section.id];
    if (cur && typeof cur === "object" && !Array.isArray(cur)) {
      base[section.id] = { ...def, ...(cur as Record<string, unknown>) };
    }
  }
  return base;
}
