import { Suspense } from 'react'
import Link from 'next/link'
import AdminNav from '../../components/AdminNav'
import BayarForm from './bayar-form'

export default function BayarIuranPage() {
  return (
    <>
      <AdminNav />
      <main className="min-h-screen bg-gradient-to-b from-black via-[#041a0d] to-black text-white p-6">
        <div className="max-w-2xl mx-auto animate-fadeIn">
          <div className="mb-6">
            <Link href="/iuran" className="text-[#D4AF37] text-sm hover:underline">
              ← Kembali ke Iuran
            </Link>
          </div>
          <h1 className="text-3xl font-black mb-2">
            Bayar <span className="text-[#D4AF37]">Iuran</span>
          </h1>
          <p className="text-gray-400 text-sm mb-6">Rp 15.000/bulan • bisa bayar beberapa bulan sekaligus</p>
          <Suspense fallback={<div className="text-gray-400">Memuat form...</div>}>
            <BayarForm />
          </Suspense>
        </div>
      </main>
    </>
  )
}