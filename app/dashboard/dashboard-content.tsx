'use client'

import { useEffect, useState } from 'react'
import { createBrowserSupabase } from '@/lib/supabase/browser'
import {
  Users,
  Wallet,
  TrendingUp,
  AlertCircle,
  Bell,
  UserCheck,
  Clock,
  Calendar,
  CheckCircle,
} from 'lucide-react'
import Link from 'next/link'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'

export default function DashboardContent() {
  const [loading, setLoading] = useState(true)
  const [profile, setProfile] = useState<any>(null)
  const [email, setEmail] = useState('')
  const [totalAnggota, setTotalAnggota] = useState(0)
  const [iuranLunas, setIuranLunas] = useState(0)
  const [tunggakan, setTunggakan] = useState(0)
  const [totalTunggakan, setTotalTunggakan] = useState(0)
  const [saldoKas, setSaldoKas] = useState(0)
  const [totalTagihan, setTotalTagihan] = useState(0)

  const [pendingAnggota, setPendingAnggota] = useState(0)
  const [belumBayarBulanIni, setBelumBayarBulanIni] = useState(0)
  const [tunggakanList, setTunggakanList] = useState<any[]>([])
  const [absensiTerakhir, setAbsensiTerakhir] = useState<any>(null)
  const [chartData, setChartData] = useState<any[]>([])

  useEffect(() => {
    async function load() {
      const supabase = createBrowserSupabase()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { setLoading(false); return }

      setEmail(user.email || '')

      const { data: prof } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle()
      setProfile(prof)

      const periode = new Date().toISOString().slice(0, 7)

      const [
        { count: countAktif },
        { data: iuranBulanIni },
        { data: kas },
        { count: countPending },
        { data: absensi },
        { data: semuaIuran },
      ] = await Promise.all([
        supabase.from('anggota').select('*', { count: 'exact', head: true }).eq('status', 'aktif'),
        supabase.from('iuran').select('nominal, status, periode, anggota_id').eq('periode', periode),
        supabase.from('kas_transaksi').select('tipe, nominal'),
        supabase.from('anggota').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
        supabase.from('absensi').select('*').order('created_at', { ascending: false }).limit(1),
        supabase.from('iuran').select('periode, status, nominal').order('periode', { ascending: true }),
      ])

      setTotalAnggota(countAktif ?? 0)

      const lunasArr = iuranBulanIni?.filter((i) => i.status === 'lunas') ?? []
      const belumArr = iuranBulanIni?.filter((i) => i.status !== 'lunas') ?? []

      setIuranLunas(lunasArr.reduce((a, b) => a + Number(b.nominal), 0))
      setTunggakan(belumArr.length)
      setTotalTunggakan(belumArr.reduce((a, b) => a + Number(b.nominal), 0))
      setTotalTagihan(iuranBulanIni?.length ?? 0)
      setSaldoKas(kas?.reduce((a, b) => a + (b.tipe === 'masuk' ? Number(b.nominal) : -Number(b.nominal)), 0) ?? 0)

      setPendingAnggota(countPending ?? 0)
      setBelumBayarBulanIni(belumArr.length)

      if (belumArr.length > 0) {
        const belumIds = belumArr.map((i) => i.anggota_id)
        const { data: anggotaBelum } = await supabase
          .from('anggota')
          .select('id, no_anggota, nama_lengkap')
          .in('id', belumIds)
          .limit(5)
        setTunggakanList(anggotaBelum ?? [])
      }

      setAbsensiTerakhir(absensi?.[0] ?? null)

      // Data chart: 6 bulan terakhir
      const now = new Date()
      const bulanList: { periode: string; label: string }[] = []
      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
        const p = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
        const label = d.toLocaleDateString('id-ID', { month: 'short', year: '2-digit' })
        bulanList.push({ periode: p, label })
      }

      const chart = bulanList.map(({ periode, label }) => {
        const rows = semuaIuran?.filter((i) => i.periode === periode) ?? []
        const lunas = rows.filter((i) => i.status === 'lunas').length
        const belum = rows.filter((i) => i.status !== 'lunas').length
        return { bulan: label, Lunas: lunas, Belum: belum }
      })
      setChartData(chart)

      setLoading(false)
    }
    load()
  }, [])

  if (loading) return <p className="text-gray-400 animate-pulse">Memuat dashboard...</p>
  if (!profile && !email) return <p className="text-gray-400">Silakan login terlebih dahulu.</p>

  const persenLunas = totalTagihan > 0 ? Math.round(((totalTagihan - belumBayarBulanIni) / totalTagihan) * 100) : 0

  return (
    <>
      <p className="text-gray-400 text-sm mb-6">
        Halo, <span className="text-[#D4AF37] font-bold">{profile?.nama_lengkap || email}</span> — Role: {profile?.role || 'anggota'}
      </p>

      {/* Statistik utama */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard icon={<Users />} label="Anggota Aktif" value={totalAnggota} />
        <StatCard icon={<TrendingUp />} label="Iuran Bulan Ini" value={`Rp ${iuranLunas.toLocaleString('id-ID')}`} />
        <StatCard
          icon={<AlertCircle />}
          label="Belum Bayar"
          value={`${tunggakan} anggota`}
          sub={`Rp ${totalTunggakan.toLocaleString('id-ID')}`}
          warnaSub="text-red-400"
        />
        <StatCard icon={<Wallet />} label="Saldo Kas" value={`Rp ${saldoKas.toLocaleString('id-ID')}`} />
      </div>

      {/* Persentase Lunas */}
      <div className="glass rounded-2xl p-5 mb-6">
        <div className="flex justify-between items-center mb-2">
          <p className="text-sm text-gray-400">Progress Iuran Bulan Ini</p>
          <p className="text-lg font-black text-[#D4AF37]">{persenLunas}%</p>
        </div>
        <div className="w-full bg-white/10 rounded-full h-3 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#D4AF37] to-green-400 rounded-full transition-all"
            style={{ width: `${persenLunas}%` }}
          />
        </div>
        <p className="text-xs text-gray-400 mt-2">
          {totalTagihan - belumBayarBulanIni} dari {totalTagihan} tagihan sudah lunas
        </p>
      </div>

      {/* Grafik Iuran */}
      <div className="glass rounded-2xl p-5 mb-6">
        <h2 className="text-lg font-bold text-[#D4AF37] mb-4">📊 Iuran 6 Bulan Terakhir</h2>
        <div className="w-full h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <XAxis dataKey="bulan" stroke="#9ca3af" fontSize={12} />
              <YAxis stroke="#9ca3af" fontSize={12} />
              <Tooltip
                contentStyle={{ backgroundColor: '#0a0a0a', border: '1px solid #D4AF37', borderRadius: 8 }}
                labelStyle={{ color: '#D4AF37' }}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="Lunas" fill="#22c55e" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Belum" fill="#D4AF37" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Notifikasi */}
      <div className="glass rounded-2xl p-6 mb-6">
        <h2 className="text-lg font-bold text-[#D4AF37] mb-4 flex items-center gap-2">
          <Bell size={20} /> Notifikasi & Tindakan
        </h2>

        <div className="space-y-3">
          {pendingAnggota > 0 && (
            <div className="flex items-center gap-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-3">
              <UserCheck size={20} className="text-yellow-400" />
              <div className="flex-1">
                <p className="font-semibold text-yellow-400">
                  {pendingAnggota} anggota baru menunggu verifikasi
                </p>
                <p className="text-xs text-gray-400">Klik Detail → Verifikasi Anggota</p>
              </div>
              <Link href="/anggota" className="text-yellow-400 hover:underline text-sm font-semibold">
                Lihat →
              </Link>
            </div>
          )}

          {belumBayarBulanIni > 0 && (
            <div className="flex items-center gap-3 bg-red-500/10 border border-red-500/30 rounded-lg p-3">
              <Clock size={20} className="text-red-400" />
              <div className="flex-1">
                <p className="font-semibold text-red-400">
                  {belumBayarBulanIni} anggota belum bayar iuran bulan ini
                </p>
                <p className="text-xs text-gray-400">
                  Saldo kas berkurang — tindak lanjut bendahara
                </p>
              </div>
              <Link href="/iuran" className="text-red-400 hover:underline text-sm font-semibold">
                Lihat →
              </Link>
            </div>
          )}

          {tunggakanList.length > 0 && (
            <div className="bg-orange-500/10 border border-orange-500/30 rounded-lg p-3">
              <div className="flex items-center gap-3 mb-2">
                <AlertCircle size={20} className="text-orange-400" />
                <p className="font-semibold text-orange-400">
                  Tunggakan — {tunggakanList.length} anggota belum lunas
                </p>
              </div>
              <ul className="text-sm text-gray-300 space-y-1 ml-8">
                {tunggakanList.map((a) => (
                  <li key={a.id}>
                    <Link href={`/anggota/${a.id}`} className="hover:text-[#D4AF37]">
                      {a.no_anggota} — {a.nama_lengkap}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {absensiTerakhir && (
            <div className="flex items-center gap-3 bg-blue-500/10 border border-blue-500/30 rounded-lg p-3">
              <Calendar size={20} className="text-blue-400" />
              <div className="flex-1">
                <p className="font-semibold text-blue-400">
                  Absensi terakhir: {absensiTerakhir.kegiatan}
                </p>
                <p className="text-xs text-gray-400">
                  Tanggal: {absensiTerakhir.tanggal}
                </p>
              </div>
              <Link href="/absensi" className="text-blue-400 hover:underline text-sm font-semibold">
                Lihat →
              </Link>
            </div>
          )}

          {pendingAnggota === 0 && belumBayarBulanIni === 0 && tunggakanList.length === 0 && !absensiTerakhir && (
            <div className="flex items-center gap-3 bg-green-500/10 border border-green-500/30 rounded-lg p-3">
              <CheckCircle size={20} className="text-green-400" />
              <p className="text-green-400 font-semibold">Semua beres! Tidak ada yang perlu ditindak.</p>
            </div>
          )}
        </div>
      </div>
    </>
  )
}

function StatCard({
  icon,
  label,
  value,
  sub,
  warnaSub,
}: {
  icon: React.ReactNode
  label: string
  value: string | number
  sub?: string
  warnaSub?: string
}) {
  return (
    <div className="glass rounded-2xl p-5 hover:border-[#D4AF37]/60 transition group">
      <div className="text-[#D4AF37] group-hover:scale-110 transition">{icon}</div>
      <p className="text-sm text-gray-400 mt-2">{label}</p>
      <p className="text-2xl font-black text-white mt-1">{value}</p>
      {sub && <p className={`text-xs mt-1 font-semibold ${warnaSub || 'text-gray-400'}`}>{sub}</p>}
    </div>
  )
}