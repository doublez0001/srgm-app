'use client'

import { useEffect, useState } from 'react'
import { createBrowserSupabase } from '@/lib/supabase/browser'
import { Users, Wallet, TrendingUp, AlertCircle, Bell, UserCheck, Clock, Calendar } from 'lucide-react'
import Link from 'next/link'

export default function DashboardContent() {
  const [loading, setLoading] = useState(true)
  const [profile, setProfile] = useState<any>(null)
  const [email, setEmail] = useState('')
  const [totalAnggota, setTotalAnggota] = useState(0)
  const [iuranLunas, setIuranLunas] = useState(0)
  const [tunggakan, setTunggakan] = useState(0)
  const [saldoKas, setSaldoKas] = useState(0)

  // Notifikasi
  const [pendingAnggota, setPendingAnggota] = useState(0)
  const [belumBayarBulanIni, setBelumBayarBulanIni] = useState(0)
  const [tunggakanList, setTunggakanList] = useState<any[]>([])
  const [absensiTerakhir, setAbsensiTerakhir] = useState<any>(null)

  useEffect(() => {
    async function load() {
      const supabase = createBrowserSupabase()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { setLoading(false); return }

      setEmail(user.email || '')

      const { data: prof } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle()
      setProfile(prof)

      const periode = new Date().toISOString().slice(0, 7)

      const [
        { count: countAktif },
        { data: iuran },
        { data: kas },
        { count: countPending },
        { data: absensi },
      ] = await Promise.all([
        supabase.from('anggota').select('*', { count: 'exact', head: true }).eq('status', 'aktif'),
        supabase.from('iuran').select('nominal, status, periode, anggota_id').eq('periode', periode),
        supabase.from('kas_transaksi').select('tipe, nominal'),
        supabase.from('anggota').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
        supabase.from('absensi').select('*').order('created_at', { ascending: false }).limit(1),
      ])

      setTotalAnggota(countAktif ?? 0)
      setIuranLunas(iuran?.filter((i) => i.status === 'lunas').reduce((a, b) => a + Number(b.nominal), 0) ?? 0)
      setTunggakan(iuran?.filter((i) => i.status !== 'lunas').length ?? 0)
      setSaldoKas(kas?.reduce((a, b) => a + (b.tipe === 'masuk' ? Number(b.nominal) : -Number(b.nominal)), 0) ?? 0)

      // Notifikasi
      setPendingAnggota(countPending ?? 0)
      setBelumBayarBulanIni(iuran?.filter((i) => i.status !== 'lunas').length ?? 0)

      // Tunggakan: anggota yang belum bayar di lebih dari 1 periode
      if (iuran && iuran.length > 0) {
        const belumIds = iuran.filter((i) => i.status !== 'lunas').map((i) => i.anggota_id)
        const { data: anggotaBelum } = await supabase
          .from('anggota')
          .select('id, no_anggota, nama_lengkap')
          .in('id', belumIds)
          .limit(5)
        setTunggakanList(anggotaBelum ?? [])
      }

      setAbsensiTerakhir(absensi?.[0] ?? null)

      setLoading(false)
    }
    load()
  }, [])

  if (loading) return <p className="text-gray-400 animate-pulse">Memuat dashboard...</p>
  if (!profile && !email) return <p className="text-gray-400">Silakan login terlebih dahulu.</p>

  return (
    <>
      <p className="text-gray-400 text-sm mb-6">
        Halo, <span className="text-[#D4AF37] font-bold">{profile?.nama_lengkap || email}</span> — Role: {profile?.role || 'anggota'}
      </p>

      {/* Statistik */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard icon={<Users />} label="Anggota Aktif" value={totalAnggota} />
        <StatCard icon={<TrendingUp />} label="Iuran Bulan Ini" value={`Rp ${iuranLunas.toLocaleString('id-ID')}`} />
        <StatCard icon={<AlertCircle />} label="Belum Bayar" value={tunggakan} />
        <StatCard icon={<Wallet />} label="Saldo Kas" value={`Rp ${saldoKas.toLocaleString('id-ID')}`} />
      </div>

      {/* Notifikasi */}
      <div className="glass rounded-2xl p-6 mb-6">
        <h2 className="text-lg font-bold text-[#D4AF37] mb-4 flex items-center gap-2">
          <Bell size={20} /> Notifikasi & Tindakan
        </h2>

        <div className="space-y-3">
          {/* Pending anggota */}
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

          {/* Belum bayar bulan ini */}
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

          {/* Tunggakan list */}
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

          {/* Absensi terakhir */}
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

          {/* Kalau tidak ada notifikasi */}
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

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string | number }) {
  return (
    <div className="glass rounded-2xl p-5 hover:border-[#D4AF37]/60 transition group">
      <div className="text-[#D4AF37] group-hover:scale-110 transition">{icon}</div>
      <p className="text-sm text-gray-400 mt-2">{label}</p>
      <p className="text-2xl font-black text-white mt-1">{value}</p>
    </div>
  )
}