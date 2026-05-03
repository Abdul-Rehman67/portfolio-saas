import { redirect } from "next/navigation";
import { Sidebar } from "@/components/layout/Sidebar";
import { TopBar } from "@/components/layout/TopBar";
import { createClient } from "@/lib/supabase/server";

/**
 * Shell for authenticated app routes: sidebar, header, main content.
 */
export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  let displayName: string | null =
    (user.user_metadata?.full_name as string | undefined) ?? null;

  if (!displayName) {
    const { data: row, error } = await supabase
      .from("users")
      .select("name")
      .eq("id", user.id)
      .maybeSingle();
    if (!error && row?.name) {
      displayName = row.name;
    }
  }

  return (
    <div className="flex min-h-full flex-1">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar email={user.email ?? null} name={displayName} />
        <div className="bg-background flex-1 p-6">{children}</div>
      </div>
    </div>
  );
}
