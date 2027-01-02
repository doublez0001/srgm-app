'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createBrowserSupabase } from '@/lib/supabase/browser'

export default function BayarForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const anggotaParam = searchParams.get('anggota')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [anggota, setAnggota] = useState<any[]>([])
  const [selectedAnggota, setSelectedAnggota] = useState(anggotaParam || '')

  useEffect(() => {
    async function load() {
      const supabase = createBrowserSupabase()
      const { data } = await supabase.from('anggota').select('*').eq('status', 'aktif').order('no_anggota')
      setAnggota(data ?? [])
    }
    load()
  }, [])

  useEffect(() => {
    if (anggotaParam) setSelectedAnggota(anggotaParam)
  }, [anggotaParam])

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true); setError(''); setSuccess('')
    const form = new FormData(e.currentTarget)
    const supabase = createBrowserSupabase()

    try {
      const { error } = await supabase.rpc('bayar_iuran', {
        p_anggota_id: form.get('anggota_id') as string,
        p_periode_mulai: form.get('periode_mulai') as string,
        p_jumlah_bulan: parseInt(form.get('jumlah_bulan') as string),
        p_metode: 'qris',
        p_catatan: 'Bayar iuran via QRIS',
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
    <>
      {/* QRIS Komunitas */}
      <div className="glass rounded-2xl p-6 mb-6 text-center">
        <h2 className="text-lg font-bold text-[#D4AF37] mb-4">💳 Scan QRIS Komunitas</h2>
        <img
          src="/qris-srgm.png"
          alt="QRIS SRGM"
          className="w-56 h-56 mx-auto bg-white p-3 rounded-xl"
        />
        <p className="text-gray-400 text-xs mt-3">
          Scan QRIS di atas dengan aplikasi bank / e-wallet, lalu isi form di bawah untuk catat pembayaran
        </p>
      </div>

      <form onSubmit={handleSubmit} className="glass rounded-2xl p-6 space-y-4">
        <div>
          <label className="block text-sm text-gray-400 mb-1">Anggota *</label>
          <select
            name="anggota_id"
            required
            value={selectedAnggota}
            onChange={(e) => setSelectedAnggota(e.target.value)}
            className="w-full px-3 py-2 bg-black border border-white/20 rounded-lg text-white"
          >
            <option value="">Pilih anggota</option>
            {anggota.map((a) => (
              <option key={a.id} value={a.id}>{a.no_anggota} — {a.nama_lengkap}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm text-gray-400 mb-1">Mulai Periode *</label>
          <input
            name="periode_mulai"
            type="month"
            required
            defaultValue="2027-01"
            className="w-full px-3 py-2 bg-black border border-white/20 rounded-lg text-white"
          />
        </div>

        <div>
          <label className="block text-sm text-gray-400 mb-1">Jumlah Bulan *</label>
          <input
            name="jumlah_bulan"
            type="number"
            min={1}
            max={12}
            required
            defaultValue={1}
            className="w-full px-3 py-2 bg-black border border-white/20 rounded-lg text-white"
          />
        </div>

        <div className="bg-[#D4AF37]/10 border border-[#D4AF37]/30 rounded-lg p-3 text-sm text-[#F7E08B]">
          Metode pembayaran: <strong>QRIS</strong> (scan QRIS di atas, lalu catat pembayaran ini)
        </div>

        {error && <p className="text-red-400 text-sm bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">{error}</p>}
        {success && <p className="text-green-400 text-sm bg-green-500/10 border border-green-500/30 rounded-lg px-3 py-2">{success}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full px-6 py-3 bg-[#D4AF37] text-black font-bold rounded-xl hover:bg-[#F7E08B] transition disabled:opacity-50"
        >
          {loading ? 'Memproses...' : 'Bayar Iuran (QRIS)'}
        </button>
      </form>
    </>
  )
}