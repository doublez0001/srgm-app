'use client'

import { useEffect, useState } from 'react'
import { createBrowserSupabase } from '@/lib/supabase/browser'
import Link from 'next/link'
import AdminNav from '../components/AdminNav'

export default function KasPage() {
  const [loading, setLoading] = useState(true)
  const [kas, setKas] = useState<any[]>([])

  useEffect(() => {
    async function load() {
      const supabase = createBrowserSupabase()
      const { data } = await supabase.from('kas_transaksi').select('*').order('tanggal', { ascending: false })
      setKas(data ?? [])
      setLoading(false)
    }
    load()
  }, [])

  const totalMasuk = kas.filter((k) => k.tipe === 'masuk').reduce((a, b) => a + Number(b.nominal), 0)
  const totalKeluar = kas.filter((k) => k.tipe === 'keluar').reduce((a, b) => a + Number(b.nominal), 0)
  const saldo = totalMasuk - totalKeluar

  return (
    <>
      <AdminNav />
      <main className="min-h-screen bg-gradient-to-b from-black via-[#041a0d] to-black text-white p-6">
        <div className="max-w-6xl mx-auto animate-fadeIn">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-3xl font-black">Kas <span className="text-[#D4AF37]">Komunitas</span></h1>
              <p className="text-gray-400 text-sm">Buku kas pemasukan & pengeluaran</p>
            </div>
            <Link href="/kas/tambah" className="px-4 py-2 bg-[#D4AF37] text-black font-bold rounded-lg hover:bg-[#F7E08B] transition">
              + Catat Transaksi
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <StatBox label="Total Pemasukan" value={`Rp ${totalMasuk.toLocaleString('id-ID')}`} warna="text-green-400" />
            <StatBox label="Total Pengeluaran" value={`Rp ${totalKeluar.toLocaleString('id-ID')}`} warna="text-red-400" />
            <StatBox label="Saldo Kas" value={`Rp ${saldo.toLocaleString('id-ID')}`} warna="text-[#D4AF37]" />
          </div>

          {loading ? (
            <div className="glass rounded-2xl p-8 text-center text-gray-400 animate-pulse">Memuat...</div>
          ) : (
            <div className="glass rounded-2xl overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-[#0E4D22] text-[#F7E08B]">
                  <tr>
                    <th className="px-4 py-3 text-left">Tanggal</th>
                    <th className="px-4 py-3 text-left">Tipe</th>
                    <th className="px-4 py-3 text-left">Kategori</th>
                    <th className="px-4 py-3 text-left">Nominal</th>
                    <th className="px-4 py-3 text-left hidden md:table-cell">Keterangan</th>
                  </tr>
                </thead>
                <tbody>
                  {kas.map((k) => (
                    <tr key={k.id} className="border-t border-white/10 hover:bg-white/5 transition">
                      <td className="px-4 py-3">{k.tanggal}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded text-xs font-bold ${k.tipe === 'masuk' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                          {k.tipe}
                        </span>
                      </td>
                      <td className="px-4 py-3">{k.kategori}</td>
                      <td className="px-4 py-3 font-semibold">Rp {Number(k.nominal).toLocaleString('id-ID')}</td>
                      <td className="px-4 py-3 text-gray-400 hidden md:table-cell">{k.keterangan || '-'}</td>
                    </tr>
                  ))}
                  {kas.length === 0 && (
                    <tr><td colSpan={5} className="px-4 py-10 text-center text-gray-400">Belum ada transaksi kas</td></tr>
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

function StatBox({ label, value, warna }: { label: string; value: string; warna: string }) {
  return (
    <div className="glass rounded-2xl p-5">
      <p className="text-sm text-gray-400">{label}</p>
      <p className={`text-2xl font-black mt-1 ${warna}`}>{value}</p>
    </div>
  )
}