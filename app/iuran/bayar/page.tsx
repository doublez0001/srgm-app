import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import BayarForm from './bayar-form'

export const dynamic = 'force-dynamic'

export default async function BayarIuranPage() {
  const supabase = await createClient()
  const { data: anggota } = await supabase.from('anggota').select('*').eq('status', 'aktif').order('no_anggota')

  return (
    <main className="min-h-screen bg-black text-white p-6">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6"><Link href="/iuran" className="text-[#D4AF37] text-sm">← Kembali ke Iuran</Link></div>
        <h1 className="text-3xl font-black mb-2">Bayar <span className="text-[#D4AF37]">Iuran</span></h1>
        <p className="text-gray-400 text-sm mb-6">Rp 15.000/bulan • bisa bayar beberapa bulan sekaligus</p>
        <BayarForm anggota={anggota ?? []} />
      </div>
    </main>
  )
}