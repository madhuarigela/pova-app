import { createBrowserClient } from "@supabase/ssr";

// Used in Client Components. Session lives in cookies (via @supabase/ssr),
// NOT localStorage — avoids the XSS-stealable-token issue the old app had.
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
