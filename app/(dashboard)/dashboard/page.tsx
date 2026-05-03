import Link from "next/link";
import { Plus } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: sites } = await supabase
    .from("sites")
    .select("id, title, slug, deploy_status, deploy_url, updated_at, theme_id")
    .order("updated_at", { ascending: false });

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Your sites</h1>
          <p className="text-muted-foreground text-sm">
            Edit content or open the publish step to deploy.
          </p>
        </div>
        <Link href="/new" className={cn(buttonVariants(), "inline-flex")}>
          <Plus className="mr-2 size-4" />
          New site
        </Link>
      </div>

      {!sites?.length ? (
        <Card>
          <CardHeader>
            <CardTitle>No sites yet</CardTitle>
            <CardDescription>
              Create a portfolio or company site and publish in one click.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/new" className={cn(buttonVariants({ variant: "secondary" }))}>
              Create your first site
            </Link>
          </CardContent>
        </Card>
      ) : (
        <ul className="space-y-3">
          {sites.map((s) => (
            <li key={s.id}>
              <Card>
                <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-2 space-y-0">
                  <div>
                    <CardTitle className="text-lg">
                      {(s.title as string) ?? (s.slug as string)}
                    </CardTitle>
                    <CardDescription className="font-mono text-xs">
                      {s.slug as string}.siteforge.app
                    </CardDescription>
                  </div>
                  <Badge variant="secondary">{s.deploy_status as string}</Badge>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-2">
                  <Link
                    href={`/editor/${s.id}/content`}
                    className={cn(buttonVariants({ variant: "default", size: "sm" }))}
                  >
                    Edit
                  </Link>
                  <Link
                    href={`/editor/${s.id}/publish`}
                    className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
                  >
                    Publish
                  </Link>
                  {s.deploy_url && (
                    <a
                      href={s.deploy_url as string}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
                    >
                      Live URL
                    </a>
                  )}
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
