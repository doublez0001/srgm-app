import { Suspense } from 'react'
import Link from 'next/link'
import KasForm from './kas-form'

export const instant = false

export default function KasTambahPage() {
  return (
    <main className="min-h-screen bg-black text-white p-6">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <Link href="/kas" className="text-[#D4AF37] text-sm">
            ← Kembali ke Kas
          </Link>
        </div>
        <h1 className="text-3xl font-black mb-6">
          Catat <span className="text-[#D4AF37]">Transaksi</span>
        </h1>
        <Suspense fallback={<div className="text-gray-400">Memuat form...</div>}>
          <KasForm />
        </Suspense>
      </div>
    </main>
  )
}