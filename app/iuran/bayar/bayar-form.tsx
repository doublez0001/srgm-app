'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

export default function BayarForm({ anggota }: { anggota: any[] }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true); setError(''); setSuccess('')
    const form = new FormData(e.currentTarget)
    const supabase = createClient()

    try {
      const { error } = await supabase.rpc('bayar_iuran', {
        p_anggota_id: form.get('anggota_id') as string,
        p_periode_mulai: form.get('periode_mulai') as string,
        p_jumlah_bulan: parseInt(form.get('jumlah_bulan') as string),
        p_metode: form.get('metode') as string,
        p_catatan: 'Bayar iuran',
      })
      if (error) throw error
      setSuccess('Berhasil dibayar!')
      setTimeout(() => router.push('/iuran'), 1500)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal bayar')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 bg-white/5 border border-[#D4AF37]/30 rounded-2xl p-6">
      <div>
        <label className="block text-sm text-gray-400 mb-1">Anggota *</label>
        <select name="anggota_id" required className="w-full px-3 py-2 bg-black border border-white/20 rounded-lg text-white">
          <option value="">Pilih anggota</option>
          {anggota.map((a) => <option key={a.id} value={a.id}>{a.no_anggota} — {a.nama_lengkap}</option>)}
        </select>
      </div>
      <div>
        <label className="block text-sm text-gray-400 mb-1">Mulai Periode *</label>
        <input name="periode_mulai" type="month" required defaultValue="2027-01" className="w-full px-3 py-2 bg-black border border-white/20 rounded-lg text-white" />
      </div>
      <div>
        <label className="block text-sm text-gray-400 mb-1">Jumlah Bulan *</label>
        <input name="jumlah_bulan" type="number" min={1} max={12} required defaultValue={1} className="w-full px-3 py-2 bg-black border border-white/20 rounded-lg text-white" />
      </div>
      <div>
        <label className="block text-sm text-gray-400 mb-1">Metode *</label>
        <select name="metode" required className="w-full px-3 py-2 bg-black border border-white/20 rounded-lg text-white">
          <option value="transfer">Transfer</option>
          <option value="qris">QRIS</option>
        </select>
      </div>
      {error && <p className="text-red-400 text-sm bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">{error}</p>}
      {success && <p className="text-green-400 text-sm bg-green-500/10 border border-green-500/30 rounded-lg px-3 py-2">{success}</p>}
      <button type="submit" disabled={loading} className="w-full px-6 py-3 bg-[#D4AF37] text-black font-bold rounded-xl disabled:opacity-50">
        {loading ? 'Memproses...' : 'Bayar Iuran'}
      </button>
    </form>
  )
}