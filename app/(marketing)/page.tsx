import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * Public marketing landing (Phase 7 will expand per spec).
 */
export default function MarketingHome() {
  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b border-border">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
          <span className="font-semibold">SiteForge</span>
          <div className="flex gap-2">
            <Link href="/login" className={cn(buttonVariants({ variant: "ghost" }))}>
              Log in
            </Link>
            <Link href="/signup" className={cn(buttonVariants())}>
              Get started
            </Link>
          </div>
        </div>
      </header>
      <main className="mx-auto flex max-w-3xl flex-1 flex-col justify-center gap-8 px-4 py-24 text-center">
        <p className="text-primary text-sm font-medium uppercase tracking-wide">
          One-click portfolio & company sites
        </p>
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          Your live site URL in under 15 seconds
        </h1>
        <p className="text-muted-foreground text-lg">
          Pick a theme, fill the form, publish to{" "}
          <span className="text-foreground font-medium">you.siteforge.app</span>
          — no code required.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/signup" className={cn(buttonVariants({ size: "lg" }))}>
            Start free
          </Link>
          <Link
            href="/login"
            className={cn(buttonVariants({ size: "lg", variant: "outline" }))}
          >
            I have an account
          </Link>
        </div>
      </main>
    </div>
  );
}
