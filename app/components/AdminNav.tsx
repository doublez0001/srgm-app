'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createBrowserSupabase } from '@/lib/supabase/browser'
import {
  LayoutDashboard,
  Users,
  Wallet,
  Receipt,
  FileBarChart,
  LogOut,
  Settings,
  Megaphone,
  QrCode,
} from 'lucide-react'

const menu = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/anggota', label: 'Anggota', icon: Users },
  { href: '/iuran', label: 'Iuran', icon: Receipt },
  { href: '/kas', label: 'Kas', icon: Wallet },
  { href: '/laporan', label: 'Laporan', icon: FileBarChart },
  { href: '/pengumuman', label: 'Pengumuman', icon: Megaphone },
  { href: '/absensi', label: 'Absensi', icon: QrCode },
  { href: '/admin-tools', label: 'Tools', icon: Settings },
]

export default function AdminNav() {
  const pathname = usePathname()
  const router = useRouter()

  async function logout() {
    const supabase = createBrowserSupabase()
    await supabase.auth.signOut()
    localStorage.removeItem('sb-eqgnzlucjtcgnkgjmaks-auth-token')
    router.push('/login')
  }

  return (
    <nav className="sticky top-0 z-50 backdrop-blur-xl bg-black/80 border-b border-[#D4AF37]/20">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-2">
        <Link href="/dashboard" className="flex items-center gap-2 mr-4">
          <img src="/logo-srgm.png" alt="SRGM" className="w-9 h-9 object-contain" />
          <span className="font-black text-white hidden md:block">
            SRGM <span className="text-[#D4AF37]">Admin</span>
          </span>
        </Link>

        <div className="flex-1 flex gap-1 overflow-x-auto no-scrollbar">
          {menu.map((m) => {
            const active = pathname === m.href || pathname.startsWith(m.href + '/')
            const Icon = m.icon
            return (
              <Link
                key={m.href}
                href={m.href}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold whitespace-nowrap transition ${
                  active
                    ? 'bg-[#D4AF37] text-black'
                    : 'text-gray-300 hover:bg-white/10 hover:text-[#D4AF37]'
                }`}
              >
                <Icon size={16} />
                <span className="hidden sm:inline">{m.label}</span>
              </Link>
            )
          })}
        </div>

        <button
          onClick={logout}
          className="flex items-center gap-2 px-3 py-2 border border-red-500/40 text-red-400 rounded-lg hover:bg-red-500/10 text-sm font-semibold"
        >
          <LogOut size={16} />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </nav>
  )
}