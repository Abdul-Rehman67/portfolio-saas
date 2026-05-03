"use client";

import { ThemeCard, type ThemeRow } from "@/components/theme-picker/ThemeCard";

type ThemeGridProps = {
  themes: ThemeRow[];
  selectedId: string | null;
  onSelect: (id: string) => void;
};

/**
 * Responsive grid of theme cards.
 */
export function ThemeGrid({ themes, selectedId, onSelect }: ThemeGridProps) {
  if (themes.length === 0) {
    return (
      <p className="text-muted-foreground text-sm">
        No themes available. Ensure migrations ran and theme templates exist under /themes.
      </p>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {themes.map((t) => (
        <ThemeCard
          key={t.id}
          theme={t}
          selected={selectedId === t.id}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}
