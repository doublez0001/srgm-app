import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: {
        // Bypass Web Locks — mencegah login macet "Memproses..."
        lock: async (_name, _acquireTimeout, fn) => fn(),
      },
    }
  )
}