'use client'

import { useEffect, useState } from 'react'
import { createBrowserSupabase } from '@/lib/supabase/browser'
import Link from 'next/link'
import AdminNav from '../components/AdminNav'
import ExportButton from './export-button'

export default function LaporanPage() {
  const [loading, setLoading] = useState(true)
  const [anggota, setAnggota] = useState<any[]>([])
  const [iuran, setIuran] = useState<any[]>([])
  const [kas, setKas] = useState<any[]>([])

  useEffect(() => {
    async function load() {
      const supabase = createBrowserSupabase()
      const [{ data: a }, { data: i }, { data: k }] = await Promise.all([
        supabase.from('anggota').select('*').order('no_anggota'),
        supabase.from('iuran').select('*').order('periode', { ascending: false }),
        supabase.from('kas_transaksi').select('*').order('tanggal', { ascending: false }),
      ])
      setAnggota(a ?? [])
      setIuran(i ?? [])
      setKas(k ?? [])
      setLoading(false)
    }
    load()
  }, [])

  const totalMasuk = kas.filter((k) => k.tipe === 'masuk').reduce((a, b) => a + Number(b.nominal), 0)
  const totalKeluar = kas.filter((k) => k.tipe === 'keluar').reduce((a, b) => a + Number(b.nominal), 0)
  const saldo = totalMasuk - totalKeluar
  const totalIuran = iuran.filter((i) => i.status === 'lunas').reduce((a, b) => a + Number(b.nominal), 0)

  return (
    <>
      <AdminNav />
      <main className="min-h-screen bg-gradient-to-b from-black via-[#041a0d] to-black text-white p-6">
        <div className="max-w-6xl mx-auto animate-fadeIn">
          <div className="mb-6">
            <h1 className="text-3xl font-black">Laporan <span className="text-[#D4AF37]">SRGM</span></h1>
            <p className="text-gray-400 text-sm">Rekap anggota, iuran, dan kas komunitas</p>
          </div>

          {loading ? (
            <div className="glass rounded-2xl p-8 text-center text-gray-400 animate-pulse">Memuat...</div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <StatBox label="Total Anggota" value={anggota.length} />
                <StatBox label="Iuran Lunas" value={`Rp ${totalIuran.toLocaleString('id-ID')}`} warna="text-green-400" />
                <StatBox label="Kas Masuk" value={`Rp ${totalMasuk.toLocaleString('id-ID')}`} warna="text-green-400" />
                <StatBox label="Saldo Kas" value={`Rp ${saldo.toLocaleString('id-ID')}`} warna="text-[#D4AF37]" />
              </div>

              <div className="mb-6">
                <ExportButton anggota={anggota} iuran={iuran} kas={kas} />
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="glass rounded-2xl p-5">
                  <h2 className="text-lg font-bold mb-3 text-[#D4AF37]">Rekap Iuran per Periode</h2>
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-gray-400 text-left">
                        <th className="pb-2">Periode</th>
                        <th className="pb-2">Lunas</th>
                        <th className="pb-2">Belum</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[...new Set(iuran.map((i) => i.periode))].slice(0, 12).map((p) => {
                        const lunas = iuran.filter((i) => i.periode === p && i.status === 'lunas').length
                        const belum = iuran.filter((i) => i.periode === p && i.status !== 'lunas').length
                        return (
                          <tr key={p} className="border-t border-white/10">
                            <td className="py-2">{p}</td>
                            <td className="py-2 text-green-400 font-bold">{lunas}</td>
                            <td className="py-2 text-yellow-400 font-bold">{belum}</td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="glass rounded-2xl p-5">
                  <h2 className="text-lg font-bold mb-3 text-[#D4AF37]">Ringkasan Kas</h2>
                  <div className="space-y-2 text-sm">
                    <p className="flex justify-between">
                      <span className="text-gray-400">Total Pemasukan</span>
                      <span className="text-green-400 font-bold">Rp {totalMasuk.toLocaleString('id-ID')}</span>
                    </p>
                    <p className="flex justify-between">
                      <span className="text-gray-400">Total Pengeluaran</span>
                      <span className="text-red-400 font-bold">Rp {totalKeluar.toLocaleString('id-ID')}</span>
                    </p>
                    <p className="flex justify-between border-t border-white/10 pt-2 mt-2">
                      <span className="text-gray-400">Saldo Kas</span>
                      <span className="text-[#D4AF37] font-bold">Rp {saldo.toLocaleString('id-ID')}</span>
                    </p>
                  </div>
                </div>
              </div>
            </>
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