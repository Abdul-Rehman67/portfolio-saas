/** Types aligned with each theme's `schema.json` file. */

export type FieldType =
  | "text"
  | "textarea"
  | "url"
  | "image"
  | "tags"
  | "repeatable";

export type FieldDef = {
  id: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  ai_hint?: string;
  itemFields?: FieldDef[];
};

export type SectionDef = {
  id: string;
  title: string;
  fields: FieldDef[];
};

export type ThemeSchema = {
  id: string;
  name: string;
  siteType: "portfolio" | "company";
  sections: SectionDef[];
};
