"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { ThemeSchema } from "@/lib/themes/schema-types";
import { SectionForm } from "@/components/editor/SectionForm";

type StepWizardProps = {
  schema: ThemeSchema;
  siteId: string;
};

/**
 * Tabbed navigation between content sections.
 */
export function StepWizard({ schema, siteId }: StepWizardProps) {
  const first = schema.sections[0]?.id ?? "hero";

  return (
    <Tabs defaultValue={first} className="w-full">
      <TabsList className="mb-4 h-auto w-full flex-wrap justify-start gap-1">
        {schema.sections.map((s) => (
          <TabsTrigger key={s.id} value={s.id} className="text-xs sm:text-sm">
            {s.title}
          </TabsTrigger>
        ))}
      </TabsList>
      {schema.sections.map((s) => (
        <TabsContent key={s.id} value={s.id} className="mt-0">
          <SectionForm section={s} siteId={siteId} />
        </TabsContent>
      ))}
    </Tabs>
  );
}
