'use client'

import { useEffect, useState } from 'react'
import { createBrowserSupabase } from '@/lib/supabase/browser'
import Link from 'next/link'
import AdminNav from '../components/AdminNav'

export default function IuranPage() {
  const [loading, setLoading] = useState(true)
  const [anggota, setAnggota] = useState<any[]>([])
  const [iuran, setIuran] = useState<any[]>([])
  const [totalKas, setTotalKas] = useState(0)

  useEffect(() => {
    async function load() {
      const supabase = createBrowserSupabase()
      const [{ data: a }, { data: i }, { data: k }] = await Promise.all([
        supabase.from('anggota').select('*').eq('status', 'aktif').order('no_anggota'),
        supabase.from('iuran').select('*').order('periode', { ascending: false }),
        supabase.from('kas_transaksi').select('tipe, nominal'),
      ])
      setAnggota(a ?? [])
      setIuran(i ?? [])
      setTotalKas(k?.reduce((x, y) => x + (y.tipe === 'masuk' ? Number(y.nominal) : -Number(y.nominal)), 0) ?? 0)
      setLoading(false)
    }
    load()
  }, [])

  const totalIuran = iuran.filter((x) => x.status === 'lunas').reduce((a, b) => a + Number(b.nominal), 0)

  return (
    <>
      <AdminNav />
      <main className="min-h-screen bg-gradient-to-b from-black via-[#041a0d] to-black text-white p-6">
        <div className="max-w-6xl mx-auto animate-fadeIn">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-3xl font-black">Iuran <span className="text-[#D4AF37]">Bulanan</span></h1>
              <p className="text-gray-400 text-sm">Rp 15.000/bulan • mulai Januari 2027</p>
            </div>
            <Link href="/iuran/bayar" className="px-4 py-2 bg-[#D4AF37] text-black font-bold rounded-lg hover:bg-[#F7E08B] transition">
              + Bayar Iuran
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <StatBox label="Anggota Aktif" value={anggota.length} />
            <StatBox label="Total Iuran Lunas" value={`Rp ${totalIuran.toLocaleString('id-ID')}`} warna="text-green-400" />
            <StatBox label="Saldo Kas" value={`Rp ${totalKas.toLocaleString('id-ID')}`} warna="text-[#D4AF37]" />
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
                  {iuran.map((i) => {
                    const a = anggota.find((x) => x.id === i.anggota_id)
                    return (
                      <tr key={i.id} className="border-t border-white/10 hover:bg-white/5 transition">
                        <td className="px-4 py-3 font-mono text-[#D4AF37]">{a?.no_anggota ?? '-'}</td>
                        <td className="px-4 py-3">{a?.nama_lengkap ?? '-'}</td>
                        <td className="px-4 py-3">{i.periode}</td>
                        <td className="px-4 py-3">Rp {Number(i.nominal).toLocaleString('id-ID')}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-1 rounded text-xs font-bold ${
                            i.status === 'lunas' ? 'bg-green-500/20 text-green-400'
                            : i.status === 'telat' ? 'bg-red-500/20 text-red-400'
                            : 'bg-yellow-500/20 text-yellow-400'
                          }`}>{i.status}</span>
                        </td>
                        <td className="px-4 py-3 hidden md:table-cell">{i.metode || '-'}</td>
                        <td className="px-4 py-3 hidden md:table-cell">{i.tgl_bayar || '-'}</td>
                      </tr>
                    )
                  })}
                  {iuran.length === 0 && (
                    <tr><td colSpan={7} className="px-4 py-10 text-center text-gray-400">Belum ada data iuran</td></tr>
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