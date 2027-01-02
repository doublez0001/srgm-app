'use client'

import { useEffect, useState, useMemo } from 'react'
import { createBrowserSupabase } from '@/lib/supabase/browser'
import { sensorNIK } from '@/lib/utils'
import Link from 'next/link'
import AdminNav from '../components/AdminNav'
import { Search } from 'lucide-react'

export default function AnggotaListPage() {
  const [loading, setLoading] = useState(true)
  const [anggota, setAnggota] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState<'semua' | 'aktif' | 'pending' | 'nonaktif'>('semua')

  useEffect(() => {
    async function load() {
      const supabase = createBrowserSupabase()
      const { data } = await supabase.from('anggota').select('*').order('no_anggota', { ascending: true })
      setAnggota(data ?? [])
      setLoading(false)
    }
    load()
  }, [])

  const filtered = useMemo(() => {
    return anggota
      .filter((a) => {
        if (filterStatus !== 'semua' && a.status !== filterStatus) return false
        if (!search) return true
        const q = search.toLowerCase()
        return (
          (a.nama_lengkap ?? '').toLowerCase().includes(q) ||
          (a.no_anggota ?? '').toLowerCase().includes(q) ||
          (a.nik ?? '').toLowerCase().includes(q) ||
          (a.plat_nomor ?? '').toLowerCase().includes(q)
        )
      })
      .sort((a, b) => {
        const order = { pending: 0, aktif: 1, nonaktif: 2 }
        const statusDiff = (order[a.status as keyof typeof order] ?? 0) - (order[b.status as keyof typeof order] ?? 0)
        if (statusDiff !== 0) return statusDiff
        return (a.no_anggota ?? '').localeCompare(b.no_anggota ?? '')
      })
  }, [anggota, search, filterStatus])

  return (
    <>
      <AdminNav />
      <main className="min-h-screen bg-gradient-to-b from-black via-[#041a0d] to-black text-white p-4 sm:p-6">
        <div className="max-w-6xl mx-auto animate-fadeIn">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-black">
                Daftar <span className="text-[#D4AF37]">Anggota</span>
              </h1>
              <p className="text-gray-400 text-sm">Total: {anggota.length} anggota</p>
            </div>
            <Link
              href="/anggota/daftar"
              className="px-4 py-2 bg-[#D4AF37] text-black font-bold rounded-lg hover:bg-[#F7E08B] transition whitespace-nowrap"
            >
              + Tambah
            </Link>
          </div>

          {/* Search + Filter */}
          <div className="glass rounded-2xl p-4 mb-4 flex flex-col sm:flex-row gap-3">
            <div className="flex-1 relative">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama, no. anggota, NIK, atau plat..."
                className="w-full pl-10 pr-3 py-2 bg-black border border-white/20 rounded-lg text-white text-sm"
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              {(['semua', 'pending', 'aktif', 'nonaktif'] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setFilterStatus(s)}
                  className={`px-3 py-2 rounded-lg text-sm font-semibold transition ${
                    filterStatus === s
                      ? 'bg-[#D4AF37] text-black'
                      : 'border border-white/20 text-gray-300 hover:bg-white/10'
                  }`}
                >
                  {s === 'semua' ? 'Semua' : s === 'pending' ? 'Pending' : s === 'aktif' ? 'Aktif' : 'Nonaktif'}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="glass rounded-2xl p-8 text-center text-gray-400 animate-pulse">Memuat...</div>
          ) : (
            <>
              {/* Tabel — desktop (md ke atas) */}
              <div className="glass rounded-2xl overflow-x-auto hidden md:block">
                <table className="w-full text-sm min-w-[700px]">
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
                    {filtered.map((a) => (
                      <tr key={a.id} className="border-t border-white/10 hover:bg-white/5 transition">
                        <td className="px-4 py-3 font-mono text-[#D4AF37]">{a.no_anggota}</td>
                        <td className="px-4 py-3 font-semibold">{a.nama_lengkap}</td>
                        <td className="px-4 py-3 text-gray-400 font-mono">{sensorNIK(a.nik)}</td>
                        <td className="px-4 py-3">{a.jenis_ojol}</td>
                        <td className="px-4 py-3 font-mono">{a.plat_nomor}</td>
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
                    {filtered.length === 0 && (
                      <tr>
                        <td colSpan={7} className="px-4 py-10 text-center text-gray-400">
                          {search || filterStatus !== 'semua' ? 'Tidak ada data yang cocok' : 'Belum ada anggota terdaftar'}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Kartu — HP (di bawah md) */}
              <div className="md:hidden space-y-3">
                {filtered.map((a) => (
                  <Link
                    key={a.id}
                    href={`/anggota/${a.id}`}
                    className="block glass rounded-2xl p-4 hover:border-[#D4AF37]/60 transition active:scale-[0.98]"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div className="min-w-0 flex-1">
                        <p className="font-mono text-[#D4AF37] text-xs">{a.no_anggota}</p>
                        <p className="font-bold text-lg truncate">{a.nama_lengkap}</p>
                      </div>
                      <span className={`px-2 py-1 rounded text-xs font-bold ml-2 shrink-0 ${
                        a.status === 'aktif' ? 'bg-green-500/20 text-green-400'
                        : a.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400'
                        : 'bg-red-500/20 text-red-400'
                      }`}>
                        {a.status}
                      </span>
                    </div>

                    <div className="text-xs text-gray-400 space-y-1">
                      <p className="font-mono">NIK: {sensorNIK(a.nik)}</p>
                      <p>{a.jenis_ojol} • {a.plat_nomor}</p>
                    </div>

                    <div className="flex justify-end mt-3">
                      <span className="text-[#D4AF37] text-sm font-semibold">
                        Detail →
                      </span>
                    </div>
                  </Link>
                ))}

                {filtered.length === 0 && (
                  <div className="glass rounded-2xl p-8 text-center text-gray-400">
                    {search || filterStatus !== 'semua' ? 'Tidak ada data yang cocok' : 'Belum ada anggota terdaftar'}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </main>
    </>
  )
}