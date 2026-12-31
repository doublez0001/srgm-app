import Link from 'next/link'
import AdminNav from '../../components/AdminNav'
import KasForm from './kas-form'

export default function KasTambahPage() {
  return (
    <>
      <AdminNav />
      <main className="min-h-screen bg-gradient-to-b from-black via-[#041a0d] to-black text-white p-6">
        <div className="max-w-2xl mx-auto animate-fadeIn">
          <div className="mb-6">
            <Link href="/kas" className="text-[#D4AF37] text-sm hover:underline">← Kembali ke Kas</Link>
          </div>
          <h1 className="text-3xl font-black mb-6">Catat <span className="text-[#D4AF37]">Transaksi</span></h1>
          <KasForm />
        </div>
      </main>
    </>
  )
}