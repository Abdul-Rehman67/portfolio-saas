import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { generateFieldCopy } from "@/lib/ai/generate-copy";

const bodySchema = z.object({
  aiHint: z.string().min(1),
  context: z.string().optional(),
});

const dailyLimit = new Map<string, { date: string; count: number }>();

function underRateLimit(userId: string, maxPerDay: number): boolean {
  const day = new Date().toISOString().slice(0, 10);
  const cur = dailyLimit.get(userId);
  if (!cur || cur.date !== day) {
    dailyLimit.set(userId, { date: day, count: 1 });
    return true;
  }
  if (cur.count >= maxPerDay) return false;
  cur.count += 1;
  return true;
}

/**
 * Generates AI copy for a form field (authenticated, rate-limited).
 */
export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data: profile } = await supabase
      .from("users")
      .select("plan")
      .eq("id", user.id)
      .maybeSingle();

    const plan = (profile?.plan as string) ?? "free";
    const max = plan === "team" ? 200 : plan === "pro" ? 50 : 5;

    if (!underRateLimit(user.id, max)) {
      return NextResponse.json(
        { error: "Daily AI copy limit reached. Upgrade for more." },
        { status: 429 },
      );
    }

    const json = await request.json();
    const parsed = bodySchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid body" }, { status: 400 });
    }

    const text = await generateFieldCopy(parsed.data);
    return NextResponse.json({ text });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "AI request failed";
    console.error(e);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
