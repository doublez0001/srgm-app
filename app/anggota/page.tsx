'use client'

import { useEffect, useState } from 'react'
import { createBrowserSupabase } from '@/lib/supabase/browser'
import { sensorNIK } from '@/lib/utils'
import Link from 'next/link'
import AdminNav from '../components/AdminNav'

export default function AnggotaListPage() {
  const [loading, setLoading] = useState(true)
  const [anggota, setAnggota] = useState<any[]>([])

  useEffect(() => {
    async function load() {
      const supabase = createBrowserSupabase()
      const { data } = await supabase.from('anggota').select('*').order('created_at', { ascending: false })
      setAnggota(data ?? [])
      setLoading(false)
    }
    load()
  }, [])

  return (
    <>
      <AdminNav />
      <main className="min-h-screen bg-gradient-to-b from-black via-[#041a0d] to-black text-white p-6">
        <div className="max-w-6xl mx-auto animate-fadeIn">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-3xl font-black">
                Daftar <span className="text-[#D4AF37]">Anggota</span>
              </h1>
              <p className="text-gray-400 text-sm">Total: {anggota.length} anggota</p>
            </div>
            <Link href="/anggota/daftar" className="px-4 py-2 bg-[#D4AF37] text-black font-bold rounded-lg hover:bg-[#F7E08B] transition">
              + Tambah
            </Link>
          </div>

          {loading ? (
            <div className="glass rounded-2xl p-8 text-center text-gray-400 animate-pulse">Memuat...</div>
          ) : (
            <div className="glass rounded-2xl overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-[#0E4D22] text-[#F7E08B]">
                  <tr>
                    <th className="px-4 py-3 text-left">No. Anggota</th>
                    <th className="px-4 py-3 text-left">Nama</th>
                    <th className="px-4 py-3 text-left">NIK</th>
                    <th className="px-4 py-3 text-left hidden md:table-cell">Jenis Ojol</th>
                    <th className="px-4 py-3 text-left hidden md:table-cell">Plat</th>
                    <th className="px-4 py-3 text-left">Status</th>
                    <th className="px-4 py-3 text-left">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {anggota.map((a) => (
                    <tr key={a.id} className="border-t border-white/10 hover:bg-white/5 transition">
                      <td className="px-4 py-3 font-mono text-[#D4AF37]">{a.no_anggota}</td>
                      <td className="px-4 py-3 font-semibold">{a.nama_lengkap}</td>
                      <td className="px-4 py-3 text-gray-400 font-mono">{sensorNIK(a.nik)}</td>
                      <td className="px-4 py-3 hidden md:table-cell">{a.jenis_ojol}</td>
                      <td className="px-4 py-3 hidden md:table-cell font-mono">{a.plat_nomor}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded text-xs font-bold ${
                          a.status === 'aktif' ? 'bg-green-500/20 text-green-400'
                          : a.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400'
                          : 'bg-red-500/20 text-red-400'
                        }`}>
                          {a.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <Link href={`/anggota/${a.id}`} className="text-[#D4AF37] hover:underline font-semibold">
                          Detail →
                        </Link>
                      </td>
                    </tr>
                  ))}
                  {anggota.length === 0 && (
                    <tr><td colSpan={7} className="px-4 py-10 text-center text-gray-400">Belum ada anggota terdaftar</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </>
  )
}