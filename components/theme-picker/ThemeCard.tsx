"use client";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type ThemeRow = {
  id: string;
  name: string;
  description: string | null;
  site_type: string;
  is_pro: boolean;
};

type ThemeCardProps = {
  theme: ThemeRow;
  selected: boolean;
  onSelect: (id: string) => void;
};

/**
 * Single selectable theme tile in the gallery.
 */
export function ThemeCard({ theme, selected, onSelect }: ThemeCardProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(theme.id)}
      className={cn("text-left transition-all", selected && "ring-ring ring-2")}
    >
      <Card className="h-full overflow-hidden">
        <div className="from-primary/15 to-muted flex aspect-[3/2] items-center justify-center bg-gradient-to-br">
          <span className="text-muted-foreground text-2xl font-bold tracking-tight">
            {theme.name.slice(0, 2).toUpperCase()}
          </span>
        </div>
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between gap-2">
            <CardTitle className="text-base">{theme.name}</CardTitle>
            {theme.is_pro && <Badge variant="secondary">Pro</Badge>}
          </div>
          {theme.description && (
            <CardDescription className="line-clamp-2">{theme.description}</CardDescription>
          )}
        </CardHeader>
        <CardContent className="text-muted-foreground text-xs">
          {theme.site_type === "both" ? "Portfolio or company" : theme.site_type}
        </CardContent>
      </Card>
    </button>
  );
}
