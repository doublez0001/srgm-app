export const instant = false
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Users, Wallet, TrendingUp, AlertCircle, LogOut } from 'lucide-react'
import Link from 'next/link'



export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle()
    
  const periode = new Date().toISOString().slice(0, 7)

  const [{ count: totalAnggota }, { data: iuranBulanIni }, { data: kas }] = await Promise.all([
    supabase.from('anggota').select('*', { count: 'exact', head: true }).eq('status', 'aktif'),
    supabase.from('iuran').select('nominal, status').eq('periode', periode),
    supabase.from('kas_transaksi').select('tipe, nominal'),
  ])

  const iuranLunas = iuranBulanIni
    ?.filter((i) => i.status === 'lunas')
    .reduce((a, b) => a + Number(b.nominal), 0) ?? 0

  const tunggakan = iuranBulanIni?.filter((i) => i.status !== 'lunas').length ?? 0

  const saldoKas = kas?.reduce(
    (a, b) => a + (b.tipe === 'masuk' ? Number(b.nominal) : -Number(b.nominal)),
    0
  ) ?? 0

  return (
    <main className="min-h-screen bg-black text-white p-6">
      <div className="max-w-6xl mx-auto">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-black">
              Dashboard <span className="text-[#D4AF37]">SRGM</span>
            </h1>
            <p className="text-gray-400 text-sm">
              Halo, {profile?.nama_lengkap || user.email} — Role: {profile?.role || 'anggota'}
            </p>
          </div>
          <Link
            href="/api/auth/signout"
            className="flex items-center gap-2 px-4 py-2 border border-red-500/40 text-red-400 rounded-xl hover:bg-red-500/10"
          >
            <LogOut size={18} /> Logout
          </Link>
                </header>

        {/* Tombol di luar grid */}
        <div className="mb-6 flex gap-3">
          <Link
            href="/anggota/daftar"
            className="px-4 py-2 bg-[#D4AF37] text-black font-bold rounded-lg hover:bg-[#c4a030]"
          >
            + Daftar Anggota
          </Link>
        </div>

        {/* Grid statistik */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <StatCard icon={<Users />} label="Anggota Aktif" value={totalAnggota ?? 0} />
          <StatCard icon={<TrendingUp />} label="Iuran Bulan Ini" value={`Rp ${iuranLunas.toLocaleString('id-ID')}`} />
          <StatCard icon={<AlertCircle />} label="Belum Bayar" value={tunggakan} />
          <StatCard icon={<Wallet />} label="Saldo Kas" value={`Rp ${saldoKas.toLocaleString('id-ID')}`} />
        </div>
    </main>
  )
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string | number }) {
  return (
    <div className="bg-white/5 border border-[#D4AF37]/30 rounded-2xl p-5">
      <div className="text-[#D4AF37]">{icon}</div>
      <p className="text-sm text-gray-400 mt-2">{label}</p>
      <p className="text-2xl font-black text-white mt-1">{value}</p>
    </div>
  )
}