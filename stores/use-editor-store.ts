import { create } from "zustand";

/** Section id -> field values */
export type FormDataShape = Record<string, Record<string, unknown>>;

type EditorState = {
  siteId: string | null;
  themeId: string | null;
  siteTitle: string;
  slug: string;
  formData: FormDataShape;
  hydrated: boolean;
  init: (p: {
    siteId: string;
    themeId: string;
    title: string;
    slug: string;
    content: Record<string, unknown>;
  }) => void;
  setSiteTitle: (t: string) => void;
  updateSection: (sectionId: string, partial: Record<string, unknown>) => void;
  setField: (sectionId: string, fieldId: string, value: unknown) => void;
  reset: () => void;
};

function asFormData(content: Record<string, unknown>): FormDataShape {
  const out: FormDataShape = {};
  for (const [k, v] of Object.entries(content)) {
    if (v && typeof v === "object" && !Array.isArray(v)) {
      out[k] = v as Record<string, unknown>;
    }
  }
  return out;
}

/**
 * Holds editor form state for the multi-section wizard + live preview.
 */
export const useEditorStore = create<EditorState>((set) => ({
  siteId: null,
  themeId: null,
  siteTitle: "",
  slug: "",
  formData: {},
  hydrated: false,
  init: ({ siteId, themeId, title, slug, content }) =>
    set({
      siteId,
      themeId,
      siteTitle: title,
      slug,
      formData: asFormData(content),
      hydrated: true,
    }),
  setSiteTitle: (siteTitle) => set({ siteTitle }),
  updateSection: (sectionId, partial) =>
    set((s) => ({
      formData: {
        ...s.formData,
        [sectionId]: { ...(s.formData[sectionId] ?? {}), ...partial },
      },
    })),
  setField: (sectionId, fieldId, value) =>
    set((s) => ({
      formData: {
        ...s.formData,
        [sectionId]: { ...(s.formData[sectionId] ?? {}), [fieldId]: value },
      },
    })),
  reset: () =>
    set({
      siteId: null,
      themeId: null,
      siteTitle: "",
      slug: "",
      formData: {},
      hydrated: false,
    }),
}));
