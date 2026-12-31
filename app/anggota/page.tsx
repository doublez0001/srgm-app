'use client'

import { useEffect, useState } from 'react'
import { createBrowserSupabase } from '@/lib/supabase/browser'
import Link from 'next/link'

export default function AnggotaListPage() {
  const [loading, setLoading] = useState(true)
  const [anggota, setAnggota] = useState<any[]>([])

  useEffect(() => {
    async function load() {
      const supabase = createBrowserSupabase()
      const { data } = await supabase
        .from('anggota')
        .select('*')
        .order('created_at', { ascending: false })
      setAnggota(data ?? [])
      setLoading(false)
    }
    load()
  }, [])

  if (loading) {
    return <main className="min-h-screen bg-black text-white p-6 flex items-center justify-center">Memuat...</main>
  }

  return (
    <main className="min-h-screen bg-black text-white p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-black">
              Daftar <span className="text-[#D4AF37]">Anggota</span>
            </h1>
            <p className="text-gray-400 text-sm">Total: {anggota.length} anggota</p>
          </div>
          <Link href="/dashboard" className="text-[#D4AF37] text-sm">← Dashboard</Link>
        </div>

        <div className="bg-white/5 border border-[#D4AF37]/30 rounded-2xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-[#0E4D22] text-[#F7E08B]">
              <tr>
                <th className="px-4 py-3 text-left">No. Anggota</th>
                <th className="px-4 py-3 text-left">Nama</th>
                <th className="px-4 py-3 text-left">NIK</th>
                <th className="px-4 py-3 text-left">Jenis Ojol</th>
                <th className="px-4 py-3 text-left">Plat</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {anggota.map((a) => (
                <tr key={a.id} className="border-t border-white/10">
                  <td className="px-4 py-3 font-mono">{a.no_anggota}</td>
                  <td className="px-4 py-3">{a.nama_lengkap}</td>
                  <td className="px-4 py-3">{a.nik}</td>
                  <td className="px-4 py-3">{a.jenis_ojol}</td>
                  <td className="px-4 py-3">{a.plat_nomor}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded text-xs ${
                      a.status === 'aktif' ? 'bg-green-500/20 text-green-400'
                      : a.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400'
                      : 'bg-red-500/20 text-red-400'
                    }`}>
                      {a.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <Link href={`/anggota/${a.id}`} className="text-[#D4AF37] hover:underline">
                      Detail
                    </Link>
                  </td>
                </tr>
              ))}
              {anggota.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-gray-400">
                    Belum ada anggota terdaftar
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  )
}