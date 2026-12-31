import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()

  const protectedPaths = ['/dashboard', '/anggota', '/iuran', '/kas', '/laporan']
  const isProtected = protectedPaths.some((p) => request.nextUrl.pathname.startsWith(p))

  // /anggota/daftar boleh publik (form pendaftaran)
  const isPublicDaftar = request.nextUrl.pathname === '/anggota/daftar'

  if (!user && isProtected && !isPublicDaftar) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  return supabaseResponse
}

export const config = {
  matcher: ['/dashboard/:path*', '/anggota/:path*', '/iuran/:path*', '/kas/:path*', '/laporan/:path*', '/api/:path*'],
}