'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

export default function KasForm() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')

    const form = new FormData(e.currentTarget)
    const supabase = createClient()

    const { error } = await supabase.from('kas_transaksi').insert({
      tanggal: form.get('tanggal') as string,
      tipe: form.get('tipe') as string,
      kategori: form.get('kategori') as string,
      nominal: Number(form.get('nominal')),
      keterangan: form.get('keterangan') as string,
    })

    if (error) {
      setError(error.message)
    } else {
      setSuccess('Transaksi berhasil dicatat!')
      setTimeout(() => router.push('/kas'), 1500)
    }
    setLoading(false)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 bg-white/5 border border-[#D4AF37]/30 rounded-2xl p-6">
      <div>
        <label className="block text-sm text-gray-400 mb-1">Tanggal *</label>
        <input
          name="tanggal"
          type="date"
          required
          defaultValue={new Date().toISOString().slice(0, 10)}
          className="w-full px-3 py-2 bg-black border border-white/20 rounded-lg text-white"
        />
      </div>

      <div>
        <label className="block text-sm text-gray-400 mb-1">Tipe *</label>
        <select name="tipe" required className="w-full px-3 py-2 bg-black border border-white/20 rounded-lg text-white">
          <option value="keluar">Pengeluaran</option>
          <option value="masuk">Pemasukan</option>
        </select>
      </div>

      <div>
        <label className="block text-sm text-gray-400 mb-1">Kategori *</label>
        <select name="kategori" required className="w-full px-3 py-2 bg-black border border-white/20 rounded-lg text-white">
          <option value="Konsumsi">Konsumsi</option>
          <option value="ATK">ATK</option>
          <option value="Transport">Transport</option>
          <option value="Donasi">Donasi</option>
          <option value="Kegiatan">Kegiatan</option>
          <option value="Lainnya">Lainnya</option>
        </select>
      </div>

      <div>
        <label className="block text-sm text-gray-400 mb-1">Nominal (Rp) *</label>
        <input
          name="nominal"
          type="number"
          min={1000}
          required
          className="w-full px-3 py-2 bg-black border border-white/20 rounded-lg text-white"
        />
      </div>

      <div>
        <label className="block text-sm text-gray-400 mb-1">Keterangan</label>
        <textarea
          name="keterangan"
          rows={2}
          className="w-full px-3 py-2 bg-black border border-white/20 rounded-lg text-white"
        />
      </div>

      {error && (
        <p className="text-red-400 text-sm bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">
          {error}
        </p>
      )}
      {success && (
        <p className="text-green-400 text-sm bg-green-500/10 border border-green-500/30 rounded-lg px-3 py-2">
          {success}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full px-6 py-3 bg-[#D4AF37] text-black font-bold rounded-xl disabled:opacity-50"
      >
        {loading ? 'Memproses...' : 'Simpan Transaksi'}
      </button>
    </form>
  )
}