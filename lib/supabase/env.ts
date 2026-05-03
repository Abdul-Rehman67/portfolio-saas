/**
 * Reads public Supabase credentials. Uses build-safe placeholders when unset so
 * `next build` can prerender; replace with real values in `.env.local` for dev/prod.
 */
export function getSupabasePublicConfig(): { url: string; anonKey: string } {
  return {
    url:
      process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://placeholder.supabase.co",
    anonKey:
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
      "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.e30.EICOJ_cH6gXyo8OBrOdJ0fSEi9x1dJx_Efqwb8OOMs8",
  };
}
