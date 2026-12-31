'use client'

import { useEffect, useState } from 'react'
import { createBrowserSupabase } from '@/lib/supabase/browser'
import { Users, Wallet, TrendingUp, AlertCircle } from 'lucide-react'

export default function DashboardContent() {
  const [loading, setLoading] = useState(true)
  const [profile, setProfile] = useState<any>(null)
  const [email, setEmail] = useState('')
  const [totalAnggota, setTotalAnggota] = useState(0)
  const [iuranLunas, setIuranLunas] = useState(0)
  const [tunggakan, setTunggakan] = useState(0)
  const [saldoKas, setSaldoKas] = useState(0)

  useEffect(() => {
    async function load() {
      const supabase = createBrowserSupabase()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { setLoading(false); return }

      setEmail(user.email || '')
      const { data: prof } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle()
      setProfile(prof)

      const periode = new Date().toISOString().slice(0, 7)
      const [{ count }, { data: iuran }, { data: kas }] = await Promise.all([
        supabase.from('anggota').select('*', { count: 'exact', head: true }).eq('status', 'aktif'),
        supabase.from('iuran').select('nominal, status').eq('periode', periode),
        supabase.from('kas_transaksi').select('tipe, nominal'),
      ])

      setTotalAnggota(count ?? 0)
      setIuranLunas(iuran?.filter((i) => i.status === 'lunas').reduce((a, b) => a + Number(b.nominal), 0) ?? 0)
      setTunggakan(iuran?.filter((i) => i.status !== 'lunas').length ?? 0)
      setSaldoKas(kas?.reduce((a, b) => a + (b.tipe === 'masuk' ? Number(b.nominal) : -Number(b.nominal)), 0) ?? 0)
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

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={<Users />} label="Anggota Aktif" value={totalAnggota} />
        <StatCard icon={<TrendingUp />} label="Iuran Bulan Ini" value={`Rp ${iuranLunas.toLocaleString('id-ID')}`} />
        <StatCard icon={<AlertCircle />} label="Belum Bayar" value={tunggakan} />
        <StatCard icon={<Wallet />} label="Saldo Kas" value={`Rp ${saldoKas.toLocaleString('id-ID')}`} />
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