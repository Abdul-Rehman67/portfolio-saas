"use client";

import type { SectionDef } from "@/lib/themes/schema-types";
import { FieldRenderer } from "@/components/editor/FieldRenderer";
import { useEditorStore } from "@/stores/use-editor-store";

type SectionFormProps = {
  section: SectionDef;
  siteId: string;
};

/**
 * Renders all fields for one schema section.
 */
export function SectionForm({ section, siteId }: SectionFormProps) {
  const formData = useEditorStore((s) => s.formData);
  const setField = useEditorStore((s) => s.setField);

  const sectionValues = formData[section.id] ?? {};

  return (
    <div className="space-y-6">
      {section.fields.map((field) => (
        <FieldRenderer
          key={field.id}
          field={field}
          sectionId={section.id}
          siteId={siteId}
          value={sectionValues[field.id]}
          onChange={(v) => setField(section.id, field.id, v)}
        />
      ))}
    </div>
  );
}
