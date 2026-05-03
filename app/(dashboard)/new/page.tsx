import { NewSiteWizard } from "@/components/new-site/NewSiteWizard";

export default function NewSitePage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">New site</h1>
        <p className="text-muted-foreground text-sm">
          Choose a type, pick a theme, then set your subdomain slug.
        </p>
      </div>
      <NewSiteWizard />
    </div>
  );
}
