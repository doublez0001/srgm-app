import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function GET(request: NextRequest) {
  const supabase = await createClient()
  await supabase.auth.signOut()

  // Redirect relatif — otomatis ikut domain yang sedang dipakai (Vercel/localhost)
  const url = new URL('/login', request.url)
  return NextResponse.redirect(url)
}