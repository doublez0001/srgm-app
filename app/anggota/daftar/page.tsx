'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export default function DaftarAnggotaPage() {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
  e.preventDefault()
  setLoading(true)
  setError('')
  setSuccess('')

  const form = new FormData(e.currentTarget)
  const data = {
    nama_lengkap: form.get('nama_lengkap') as string,
    nik: form.get('nik') as string,
    no_hp: form.get('no_hp') as string,
    email: form.get('email') as string,
    alamat: form.get('alamat') as string,
    kecamatan: form.get('kecamatan') as string,
    jenis_ojol: form.get('jenis_ojol') as string,
    plat_nomor: form.get('plat_nomor') as string,
    merk_motor: form.get('merk_motor') as string,
    no_sim: form.get('no_sim') as string,
  }

  try {
    const res = await fetch('/api/anggota', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })

    const json = await res.json()

    if (!res.ok) {
      throw new Error(json.error || 'Gagal mendaftar')
    }

    setSuccess('Pendaftaran berhasil! Tunggu verifikasi admin.')
    setTimeout(() => router.push('/dashboard'), 2000)
  } catch (err) {
    setError(err instanceof Error ? err.message : 'Gagal mendaftar')
  } finally {
    setLoading(false)
  }
}

  return (
    <main className="min-h-screen bg-black text-white p-6">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <Link href="/dashboard" className="text-[#D4AF37] text-sm">← Kembali ke Dashboard</Link>
        </div>

        <h1 className="text-3xl font-black mb-2">
          Daftar <span className="text-[#D4AF37]">Anggota</span>
        </h1>
        <p className="text-gray-400 text-sm mb-6">
          Isi data diri Anda untuk bergabung di Solidaritas Riders Garuda Manokwari
        </p>

        <form onSubmit={handleSubmit} className="space-y-4 bg-white/5 border border-[#D4AF37]/30 rounded-2xl p-6">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Nama Lengkap *</label>
              <input name="nama_lengkap" required className="w-full px-3 py-2 bg-black border border-white/20 rounded-lg text-white" />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">NIK (16 digit) *</label>
              <input name="nik" required maxLength={16} className="w-full px-3 py-2 bg-black border border-white/20 rounded-lg text-white" />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">No HP *</label>
              <input name="no_hp" required className="w-full px-3 py-2 bg-black border border-white/20 rounded-lg text-white" />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Email</label>
              <input name="email" type="email" className="w-full px-3 py-2 bg-black border border-white/20 rounded-lg text-white" />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Alamat *</label>
            <textarea name="alamat" required rows={2} className="w-full px-3 py-2 bg-black border border-white/20 rounded-lg text-white" />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Kecamatan *</label>
              <input name="kecamatan" required className="w-full px-3 py-2 bg-black border border-white/20 rounded-lg text-white" />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Jenis Ojol *</label>
              <select name="jenis_ojol" required className="w-full px-3 py-2 bg-black border border-white/20 rounded-lg text-white">
                <option value="Gojek">Gojek</option>
                <option value="Grab">Grab</option>
                <option value="Maxim">Maxim</option>
                <option value="Lainnya">Lainnya</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Plat Nomor *</label>
              <input name="plat_nomor" required className="w-full px-3 py-2 bg-black border border-white/20 rounded-lg text-white" />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Merk Motor *</label>
              <input name="merk_motor" required className="w-full px-3 py-2 bg-black border border-white/20 rounded-lg text-white" />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">No SIM</label>
              <input name="no_sim" className="w-full px-3 py-2 bg-black border border-white/20 rounded-lg text-white" />
            </div>
          </div>

          {error && <p className="text-red-400 text-sm bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">{error}</p>}
          {success && <p className="text-green-400 text-sm bg-green-500/10 border border-green-500/30 rounded-lg px-3 py-2">{success}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full px-6 py-3 bg-[#D4AF37] text-black font-bold rounded-xl disabled:opacity-50"
          >
            {loading ? 'Memproses...' : 'Daftar Sekarang'}
          </button>
        </form>
      </div>
    </main>
  )
}