"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

type EditorNavProps = {
  siteId: string;
};

/**
 * Sub-navigation between content editor and publish step.
 */
export function EditorNav({ siteId }: EditorNavProps) {
  const pathname = usePathname();
  const base = `/editor/${siteId}`;
  const links = [
    { href: `${base}/content`, label: "Content" },
    { href: `${base}/publish`, label: "Publish" },
  ];

  return (
    <nav className="border-b border-border bg-background px-4 py-2">
      <div className="flex gap-1">
        {links.map(({ href, label }) => {
          const active = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "rounded-md px-3 py-1.5 text-sm font-medium",
                active
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:bg-muted/60",
              )}
            >
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
