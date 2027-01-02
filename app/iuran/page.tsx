'use client'

import { useEffect, useState, useMemo } from 'react'
import { createBrowserSupabase } from '@/lib/supabase/browser'
import Link from 'next/link'
import AdminNav from '../components/AdminNav'
import { Search } from 'lucide-react'

export default function IuranPage() {
  const [loading, setLoading] = useState(true)
  const [anggota, setAnggota] = useState<any[]>([])
  const [iuran, setIuran] = useState<any[]>([])
  const [totalKas, setTotalKas] = useState(0)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState<'semua' | 'lunas' | 'belum'>('semua')
  const [periodeIni, setPeriodeIni] = useState('')

  useEffect(() => {
    setPeriodeIni(new Date().toISOString().slice(0, 7))
  }, [])

  useEffect(() => {
    async function load() {
      const supabase = createBrowserSupabase()
      const [{ data: a }, { data: i }, { data: k }] = await Promise.all([
        supabase.from('anggota').select('*').eq('status', 'aktif').order('no_anggota'),
        supabase.from('iuran').select('*'),
        supabase.from('kas_transaksi').select('tipe, nominal'),
      ])
      setAnggota(a ?? [])
      setIuran(i ?? [])
      setTotalKas(k?.reduce((x, y) => x + (y.tipe === 'masuk' ? Number(y.nominal) : -Number(y.nominal)), 0) ?? 0)
      setLoading(false)
    }
    load()
  }, [])

  // Filter hanya bulan berjalan
  const iuranBulanIni = useMemo(() => {
    if (!periodeIni) return []
    return iuran.filter((i) => i.periode === periodeIni)
  }, [iuran, periodeIni])

  const totalIuran = iuranBulanIni.filter((x) => x.status === 'lunas').reduce((a, b) => a + Number(b.nominal), 0)

  const filtered = useMemo(() => {
    const map = new Map(anggota.map((a) => [a.id, a]))
    return iuranBulanIni
      .map((i) => ({
        ...i,
        anggota: map.get(i.anggota_id),
      }))
      .filter((i) => {
        if (filterStatus !== 'semua' && i.status !== filterStatus) return false
        if (!search) return true
        const q = search.toLowerCase()
        return (
          (i.anggota?.nama_lengkap ?? '').toLowerCase().includes(q) ||
          (i.anggota?.no_anggota ?? '').toLowerCase().includes(q) ||
          (i.anggota?.nik ?? '').toLowerCase().includes(q)
        )
      })
      .sort((a, b) => {
        const order = { belum: 0, telat: 1, lunas: 2 }
        const diff = (order[a.status as keyof typeof order] ?? 0) - (order[b.status as keyof typeof order] ?? 0)
        if (diff !== 0) return diff
        return (a.anggota?.no_anggota ?? '').localeCompare(b.anggota?.no_anggota ?? '')
      })
  }, [iuranBulanIni, anggota, search, filterStatus])

  return (
    <>
      <AdminNav />
      <main className="min-h-screen bg-gradient-to-b from-black via-[#041a0d] to-black text-white p-6">
        <div className="max-w-6xl mx-auto animate-fadeIn">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-3xl font-black">Iuran <span className="text-[#D4AF37]">Bulanan</span></h1>
              <p className="text-gray-400 text-sm">
                Periode: <span className="text-[#D4AF37] font-mono">{periodeIni}</span> • Rp 15.000/bulan
              </p>
            </div>
            <Link href="/iuran/bayar" className="px-4 py-2 bg-[#D4AF37] text-black font-bold rounded-lg hover:bg-[#F7E08B] transition">
              + Bayar Iuran
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <StatBox label="Anggota Aktif" value={anggota.length} />
            <StatBox label={`Iuran Lunas (${periodeIni})`} value={`Rp ${totalIuran.toLocaleString('id-ID')}`} warna="text-green-400" />
            <StatBox label="Saldo Kas" value={`Rp ${totalKas.toLocaleString('id-ID')}`} warna="text-[#D4AF37]" />
          </div>

          <div className="glass rounded-2xl p-4 mb-4 flex flex-col sm:flex-row gap-3">
            <div className="flex-1 relative">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama, no. anggota, atau NIK..."
                className="w-full pl-10 pr-3 py-2 bg-black border border-white/20 rounded-lg text-white text-sm"
              />
            </div>
            <div className="flex gap-2">
              {(['semua', 'belum', 'lunas'] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setFilterStatus(s)}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
                    filterStatus === s
                      ? 'bg-[#D4AF37] text-black'
                      : 'border border-white/20 text-gray-300 hover:bg-white/10'
                  }`}
                >
                  {s === 'semua' ? 'Semua' : s === 'belum' ? 'Belum Bayar' : 'Lunas'}
                </button>
              ))}
            </div>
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
                    <th className="px-4 py-3 text-left">Periode</th>
                    <th className="px-4 py-3 text-left">Nominal</th>
                    <th className="px-4 py-3 text-left">Status</th>
                    <th className="px-4 py-3 text-left hidden md:table-cell">Metode</th>
                    <th className="px-4 py-3 text-left hidden md:table-cell">Tgl Bayar</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((i) => (
                    <tr key={i.id} className="border-t border-white/10 hover:bg-white/5 transition">
                      <td className="px-4 py-3 font-mono text-[#D4AF37]">{i.anggota?.no_anggota ?? '-'}</td>
                      <td className="px-4 py-3">{i.anggota?.nama_lengkap ?? '-'}</td>
                      <td className="px-4 py-3">{i.periode}</td>
                      <td className="px-4 py-3">Rp {Number(i.nominal).toLocaleString('id-ID')}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded text-xs font-bold ${
                          i.status === 'lunas' ? 'bg-green-500/20 text-green-400'
                          : i.status === 'telat' ? 'bg-red-500/20 text-red-400'
                          : 'bg-yellow-500/20 text-yellow-400'
                        }`}>
                          {i.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell">{i.metode || '-'}</td>
                      <td className="px-4 py-3 hidden md:table-cell">{i.tgl_bayar || '-'}</td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-4 py-10 text-center text-gray-400">
                        {search || filterStatus !== 'semua'
                          ? 'Tidak ada data yang cocok'
                          : `Belum ada tagihan untuk periode ${periodeIni}`}
                      </td>
                    </tr>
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

function StatBox({ label, value, warna = 'text-white' }: { label: string; value: string | number; warna?: string }) {
  return (
    <div className="glass rounded-2xl p-5">
      <p className="text-sm text-gray-400">{label}</p>
      <p className={`text-2xl font-black mt-1 ${warna}`}>{value}</p>
    </div>
  )
}