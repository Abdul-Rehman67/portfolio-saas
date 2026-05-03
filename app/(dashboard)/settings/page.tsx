import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

/**
 * Account & billing placeholder (Stripe in Phase 6).
 */
export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="text-muted-foreground text-sm">
          Account and billing will be wired in Phase 6 (Stripe).
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Plan</CardTitle>
          <CardDescription>You are on the Free plan.</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm">
            Upgrade flows and the customer portal will appear here.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
