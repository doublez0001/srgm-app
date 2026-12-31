import { createClient } from '@/lib/supabase/server'
import { Users, Wallet, TrendingUp, AlertCircle } from 'lucide-react'

export const instant = false

export default async function DashboardContent() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return (
      <p className="text-gray-400">
        Silakan login terlebih dahulu untuk melihat data dashboard.
      </p>
    )
  }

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

  const iuranLunas =
    iuranBulanIni
      ?.filter((i) => i.status === 'lunas')
      .reduce((a, b) => a + Number(b.nominal), 0) ?? 0

  const tunggakan = iuranBulanIni?.filter((i) => i.status !== 'lunas').length ?? 0

  const saldoKas =
    kas?.reduce(
      (a, b) => a + (b.tipe === 'masuk' ? Number(b.nominal) : -Number(b.nominal)),
      0
    ) ?? 0

  return (
    <>
      <p className="text-gray-400 text-sm mb-6">
        Halo, {profile?.nama_lengkap || user.email} — Role: {profile?.role || 'anggota'}
      </p>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard icon={<Users />} label="Anggota Aktif" value={totalAnggota ?? 0} />
        <StatCard
          icon={<TrendingUp />}
          label="Iuran Bulan Ini"
          value={`Rp ${iuranLunas.toLocaleString('id-ID')}`}
        />
        <StatCard icon={<AlertCircle />} label="Belum Bayar" value={tunggakan} />
        <StatCard
          icon={<Wallet />}
          label="Saldo Kas"
          value={`Rp ${saldoKas.toLocaleString('id-ID')}`}
        />
      </div>
    </>
  )
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string | number
}) {
  return (
    <div className="bg-white/5 border border-[#D4AF37]/30 rounded-2xl p-5">
      <div className="text-[#D4AF37]">{icon}</div>
      <p className="text-sm text-gray-400 mt-2">{label}</p>
      <p className="text-2xl font-black text-white mt-1">{value}</p>
    </div>
  )
}