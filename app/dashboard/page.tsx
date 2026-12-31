import { Suspense } from 'react'
import Link from 'next/link'
import { LogOut } from 'lucide-react'
import DashboardContent from './dashboard-content'

export default function DashboardPage() {
  return (
    <main className="min-h-screen bg-black text-white p-6">
      <div className="max-w-6xl mx-auto">
        <header className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-3">
            <img
              src="/logo-srgm.png"
              alt="Logo SRGM"
              className="w-14 h-14 object-contain"
            />
            <div>
              <h1 className="text-3xl font-black">
                Dashboard <span className="text-[#D4AF37]">SRGM</span>
              </h1>
              <p className="text-gray-400 text-sm">Sistem Manajemen Komunitas</p>
            </div>
          </div>
          <Link
            href="/api/auth/signout"
            className="flex items-center gap-2 px-4 py-2 border border-red-500/40 text-red-400 rounded-xl hover:bg-red-500/10"
          >
            <LogOut size={18} /> Logout
          </Link>
        </header>

        <div className="mb-6 flex flex-wrap gap-3">
          <Link
            href="/anggota/daftar"
            className="px-4 py-2 bg-[#D4AF37] text-black font-bold rounded-lg hover:bg-[#c4a030]"
          >
            + Daftar Anggota
          </Link>
          <Link
            href="/anggota"
            className="px-4 py-2 border-2 border-[#D4AF37] text-[#D4AF37] font-bold rounded-lg hover:bg-[#D4AF37]/10"
          >
            Daftar Anggota
          </Link>
          <Link
            href="/iuran"
            className="px-4 py-2 border-2 border-[#D4AF37] text-[#D4AF37] font-bold rounded-lg hover:bg-[#D4AF37]/10"
          >
            Iuran Bulanan
          </Link>
          <Link
            href="/kas"
            className="px-4 py-2 border-2 border-[#D4AF37] text-[#D4AF37] font-bold rounded-lg hover:bg-[#D4AF37]/10"
          >
            Kas
          </Link>
          <Link
            href="/laporan"
            className="px-4 py-2 border-2 border-[#D4AF37] text-[#D4AF37] font-bold rounded-lg hover:bg-[#D4AF37]/10"
          >
            Laporan
          </Link>
        </div>

        <Suspense fallback={<div className="text-gray-400">Memuat dashboard...</div>}>
          <DashboardContent />
        </Suspense>
      </div>
    </main>
  )
}