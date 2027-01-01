import { Suspense } from 'react'
import Link from 'next/link'
import AdminNav from '../components/AdminNav'
import DashboardContent from './dashboard-content'

export default function DashboardPage() {
  return (
    <>
      <AdminNav />
      <main className="min-h-screen bg-gradient-to-b from-black via-[#041a0d] to-black text-white p-6">
        <div className="max-w-6xl mx-auto animate-fadeIn">
          <div className="flex justify-between items-center mb-6 flex-wrap gap-3">
            <div>
              <h1 className="text-3xl font-black">
                Dashboard <span className="text-[#D4AF37]">SRGM</span>
              </h1>
              <p className="text-gray-400 text-sm">Sistem Manajemen Komunitas</p>
            </div>
            <div className="flex gap-2">
              <Link
                href="/member"
                className="px-4 py-2 border-2 border-[#D4AF37] text-[#D4AF37] font-bold rounded-lg hover:bg-[#D4AF37]/10 transition"
              >
                Lihat sebagai Member
              </Link>
              <Link
                href="/anggota/daftar"
                className="px-4 py-2 bg-[#D4AF37] text-black font-bold rounded-lg hover:bg-[#F7E08B] transition shadow-lg shadow-[#D4AF37]/20"
              >
                + Daftar Anggota
              </Link>
            </div>
          </div>

          <Suspense fallback={<div className="text-gray-400">Memuat dashboard...</div>}>
            <DashboardContent />
          </Suspense>
        </div>
      </main>
    </>
  )
}