import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import ExportButton from './export-button'

export const instant = false

export default async function LaporanPage() {
  const supabase = await createClient()

  const [{ data: anggota }, { data: iuran }, { data: kas }] = await Promise.all([
    supabase.from('anggota').select('*').order('no_anggota'),
    supabase.from('iuran').select('*').order('periode', { ascending: false }),
    supabase.from('kas_transaksi').select('*').order('tanggal', { ascending: false }),
  ])

  const totalMasuk = kas?.filter((k) => k.tipe === 'masuk').reduce((a, b) => a + Number(b.nominal), 0) ?? 0
  const totalKeluar = kas?.filter((k) => k.tipe === 'keluar').reduce((a, b) => a + Number(b.nominal), 0) ?? 0
  const saldo = totalMasuk - totalKeluar

  const totalIuranLunas = iuran?.filter((i) => i.status === 'lunas').reduce((a, b) => a + Number(b.nominal), 0) ?? 0

  return (
    <main className="min-h-screen bg-black text-white p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-black">
              Laporan <span className="text-[#D4AF37]">SRGM</span>
            </h1>
            <p className="text-gray-400 text-sm">Rekap anggota, iuran, dan kas komunitas</p>
          </div>
          <Link href="/dashboard" className="text-[#D4AF37] text-sm">
            ← Dashboard
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <StatBox label="Total Anggota" value={anggota?.length ?? 0} />
          <StatBox label="Iuran Lunas" value={`Rp ${totalIuranLunas.toLocaleString('id-ID')}`} warna="text-green-400" />
          <StatBox label="Kas Masuk" value={`Rp ${totalMasuk.toLocaleString('id-ID')}`} warna="text-green-400" />
          <StatBox label="Saldo Kas" value={`Rp ${saldo.toLocaleString('id-ID')}`} warna="text-[#D4AF37]" />
        </div>

        <div className="mb-6">
          <ExportButton
            anggota={anggota ?? []}
            iuran={iuran ?? []}
            kas={kas ?? []}
          />
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white/5 border border-[#D4AF37]/30 rounded-2xl p-5">
            <h2 className="text-lg font-bold mb-3">Rekap Iuran per Periode</h2>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-gray-400 text-left">
                  <th className="pb-2">Periode</th>
                  <th className="pb-2">Lunas</th>
                  <th className="pb-2">Belum</th>
                </tr>
              </thead>
              <tbody>
                {[...new Set(iuran?.map((i) => i.periode) ?? [])]
                  .slice(0, 12)
                  .map((p) => {
                    const lunas = iuran?.filter((i) => i.periode === p && i.status === 'lunas').length ?? 0
                    const belum = iuran?.filter((i) => i.periode === p && i.status !== 'lunas').length ?? 0
                    return (
                      <tr key={p} className="border-t border-white/10">
                        <td className="py-2">{p}</td>
                        <td className="py-2 text-green-400">{lunas}</td>
                        <td className="py-2 text-yellow-400">{belum}</td>
                      </tr>
                    )
                  })}
              </tbody>
            </table>
          </div>

          <div className="bg-white/5 border border-[#D4AF37]/30 rounded-2xl p-5">
            <h2 className="text-lg font-bold mb-3">Ringkasan Kas</h2>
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
      </div>
    </main>
  )
}

function StatBox({ label, value, warna = 'text-white' }: { label: string; value: string | number; warna?: string }) {
  return (
    <div className="bg-white/5 border border-[#D4AF37]/30 rounded-2xl p-5">
      <p className="text-sm text-gray-400">{label}</p>
      <p className={`text-2xl font-black mt-1 ${warna}`}>{value}</p>
    </div>
  )
}