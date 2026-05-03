"use client";

import { useCallback, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useDropzone } from "react-dropzone";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { FieldDef } from "@/lib/themes/schema-types";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { AiCopyButton } from "@/components/editor/AiCopyButton";

type FieldRendererProps = {
  field: FieldDef;
  sectionId: string;
  siteId: string;
  value: unknown;
  onChange: (value: unknown) => void;
};

/**
 * Renders a single field from schema (text, textarea, url, image, tags, repeatable).
 */
export function FieldRenderer({
  field,
  sectionId,
  siteId,
  value,
  onChange,
}: FieldRendererProps) {
  if (field.type === "repeatable" && field.itemFields?.length) {
    const rows = Array.isArray(value) ? (value as Record<string, unknown>[]) : [];
    const updateRow = (index: number, key: string, v: unknown) => {
      const next = rows.map((r, i) =>
        i === index ? { ...r, [key]: v } : r,
      );
      onChange(next);
    };
    const addRow = () => {
      const empty: Record<string, unknown> = {};
      for (const f of field.itemFields!) {
        empty[f.id] = "";
      }
      onChange([...rows, empty]);
    };
    const removeRow = (index: number) => {
      onChange(rows.filter((_, i) => i !== index));
    };

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Label>{field.label}</Label>
          <Button type="button" variant="secondary" size="sm" onClick={addRow}>
            <Plus className="mr-1 size-3.5" />
            Add
          </Button>
        </div>
        {rows.length === 0 ? (
          <p className="text-muted-foreground text-sm">No items yet. Click Add.</p>
        ) : (
          rows.map((row, i) => (
            <div
              key={i}
              className="bg-muted/40 space-y-3 rounded-lg border border-border p-3"
            >
              <div className="flex justify-end">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="text-destructive size-8 p-0"
                  onClick={() => removeRow(i)}
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
              {field.itemFields!.map((sub) => (
                <FieldRenderer
                  key={sub.id}
                  field={sub}
                  sectionId={sectionId}
                  siteId={siteId}
                  value={row[sub.id]}
                  onChange={(v) => updateRow(i, sub.id, v)}
                />
              ))}
            </div>
          ))
        )}
      </div>
    );
  }

  const str = typeof value === "string" ? value : value == null ? "" : String(value);

  const wrapAi = (el: React.ReactNode) =>
    field.ai_hint ? (
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
        <div className="min-w-0 flex-1">{el}</div>
        <AiCopyButton
          aiHint={field.ai_hint}
          onGenerated={(text) => onChange(text)}
        />
      </div>
    ) : (
      el
    );

  if (field.type === "textarea") {
    return (
      <div className="space-y-2">
        <Label htmlFor={`${sectionId}-${field.id}`}>{field.label}</Label>
        {wrapAi(
          <Textarea
            id={`${sectionId}-${field.id}`}
            placeholder={field.placeholder}
            value={str}
            rows={5}
            onChange={(e) => onChange(e.target.value)}
          />,
        )}
      </div>
    );
  }

  if (field.type === "image") {
    return (
      <ImageField
        label={field.label}
        sectionId={sectionId}
        fieldId={field.id}
        siteId={siteId}
        value={str}
        onChange={onChange}
        placeholder={field.placeholder}
      />
    );
  }

  return (
    <div className="space-y-2">
      <Label htmlFor={`${sectionId}-${field.id}`}>{field.label}</Label>
      {wrapAi(
        <Input
          id={`${sectionId}-${field.id}`}
          type={field.type === "url" ? "url" : "text"}
          placeholder={field.placeholder}
          value={str}
          onChange={(e) => onChange(e.target.value)}
        />,
      )}
    </div>
  );
}

function ImageField({
  label,
  sectionId,
  fieldId,
  siteId,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  sectionId: string;
  fieldId: string;
  siteId: string;
  value: string;
  onChange: (v: unknown) => void;
  placeholder?: string;
}) {
  const supabase = createClient();
  const [uploading, setUploading] = useState(false);

  const onDrop = useCallback(
    async (accepted: File[]) => {
      const file = accepted[0];
      if (!file) return;
      setUploading(true);
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) throw new Error("Not signed in");
        const path = `${user.id}/${siteId}/${Date.now()}-${file.name.replace(/[^\w.-]/g, "_")}`;
        const { error: upErr } = await supabase.storage
          .from("uploads")
          .upload(path, file, { upsert: true });
        if (upErr) throw upErr;
        const { data: pub } = supabase.storage.from("uploads").getPublicUrl(path);
        onChange(pub.publicUrl);
        toast.success("Image uploaded");
      } catch (e) {
        console.error(e);
        toast.error(e instanceof Error ? e.message : "Upload failed");
      } finally {
        setUploading(false);
      }
    },
    [onChange, siteId, supabase],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: false,
    accept: { "image/*": [] },
  });

  return (
    <div className="space-y-2">
      <Label htmlFor={`${sectionId}-${fieldId}`}>{label}</Label>
      <Input
        id={`${sectionId}-${fieldId}`}
        type="url"
        placeholder={placeholder ?? "https://…"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      <div
        {...getRootProps()}
        className="border-muted-foreground/25 hover:bg-muted/50 cursor-pointer rounded-md border border-dashed p-4 text-center text-sm"
      >
        <input {...getInputProps()} />
        {uploading
          ? "Uploading…"
          : isDragActive
            ? "Drop image…"
            : "Or drop an image to upload to storage"}
      </div>
    </div>
  );
}
