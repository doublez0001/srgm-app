import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default async function IuranPage() {
  const supabase = await createClient()

  const { data: anggota } = await supabase.from('anggota').select('*').eq('status', 'aktif').order('no_anggota')
  const { data: iuran } = await supabase.from('iuran').select('*').order('periode', { ascending: false })
  const { data: kas } = await supabase.from('kas_transaksi').select('tipe, nominal')

  const totalKas = kas?.reduce((a, b) => a + (b.tipe === 'masuk' ? Number(b.nominal) : -Number(b.nominal)), 0) ?? 0
  const totalIuran = iuran?.filter((i) => i.status === 'lunas').reduce((a, b) => a + Number(b.nominal), 0) ?? 0

  return (
    <main className="min-h-screen bg-black text-white p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-black">Iuran <span className="text-[#D4AF37]">Bulanan</span></h1>
            <p className="text-gray-400 text-sm">Rp 15.000/bulan • mulai Januari 2027</p>
          </div>
          <Link href="/dashboard" className="text-[#D4AF37] text-sm">← Dashboard</Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <StatBox label="Anggota Aktif" value={anggota?.length ?? 0} />
          <StatBox label="Total Iuran Lunas" value={`Rp ${totalIuran.toLocaleString('id-ID')}`} />
          <StatBox label="Saldo Kas" value={`Rp ${totalKas.toLocaleString('id-ID')}`} />
        </div>

        <div className="mb-4 flex gap-3">
          <Link href="/iuran/bayar" className="px-4 py-2 bg-[#D4AF37] text-black font-bold rounded-lg">+ Bayar Iuran</Link>
        </div>

        <div className="bg-white/5 border border-[#D4AF37]/30 rounded-2xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-[#0E4D22] text-[#F7E08B]">
              <tr>
                <th className="px-4 py-3 text-left">No. Anggota</th>
                <th className="px-4 py-3 text-left">Nama</th>
                <th className="px-4 py-3 text-left">Periode</th>
                <th className="px-4 py-3 text-left">Nominal</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Metode</th>
                <th className="px-4 py-3 text-left">Tgl Bayar</th>
              </tr>
            </thead>
            <tbody>
              {iuran?.map((i) => {
                const a = anggota?.find((x) => x.id === i.anggota_id)
                return (
                  <tr key={i.id} className="border-t border-white/10">
                    <td className="px-4 py-3 font-mono">{a?.no_anggota ?? '-'}</td>
                    <td className="px-4 py-3">{a?.nama_lengkap ?? '-'}</td>
                    <td className="px-4 py-3">{i.periode}</td>
                    <td className="px-4 py-3">Rp {Number(i.nominal).toLocaleString('id-ID')}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded text-xs ${i.status === 'lunas' ? 'bg-green-500/20 text-green-400' : i.status === 'telat' ? 'bg-red-500/20 text-red-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                        {i.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">{i.metode || '-'}</td>
                    <td className="px-4 py-3">{i.tgl_bayar || '-'}</td>
                  </tr>
                )
              })}
              {(!iuran || iuran.length === 0) && (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-400">Belum ada data iuran</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  )
}

function StatBox({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="bg-white/5 border border-[#D4AF37]/30 rounded-2xl p-5">
      <p className="text-sm text-gray-400">{label}</p>
      <p className="text-2xl font-black text-white mt-1">{value}</p>
    </div>
  )
}