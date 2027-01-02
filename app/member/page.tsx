'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createBrowserSupabase } from '@/lib/supabase/browser'
import { sensorNIK } from '@/lib/utils'
import Link from 'next/link'
import KartuAnggota from '@/app/anggota/[id]/kartu-anggota'
import { LogOut, Wallet, AlertCircle, CheckCircle, Megaphone } from 'lucide-react'

export default function MemberPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<any>(null)
  const [anggota, setAnggota] = useState<any>(null)
  const [iuran, setIuran] = useState<any[]>([])
  const [pengumuman, setPengumuman] = useState<any[]>([])
  const [periodeIni, setPeriodeIni] = useState('')

  useEffect(() => {
    setPeriodeIni(new Date().toISOString().slice(0, 7))
  }, [])

  useEffect(() => {
    async function load() {
      const supabase = createBrowserSupabase()
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) {
        router.push('/login')
        return
      }

      setUser(user)

      const { data: a } = await supabase
        .from('anggota')
        .select('*')
        .or(`user_id.eq.${user.id},email.eq.${user.email}`)
        .maybeSingle()

      setAnggota(a)

      if (a) {
        const { data: i } = await supabase
          .from('iuran')
          .select('*')
          .eq('anggota_id', a.id)
          .order('periode', { ascending: false })
        setIuran(i ?? [])
      }

      const { data: p } = await supabase
        .from('pengumuman')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(5)
      setPengumuman(p ?? [])

      setLoading(false)
    }
    load()
  }, [router])

  async function logout() {
    const supabase = createBrowserSupabase()
    await supabase.auth.signOut()
    localStorage.removeItem('sb-eqgnzlucjtcgnkgjmaks-auth-token')
    router.push('/login')
  }

  const iuranBulanIni = iuran.find((i) => i.periode === periodeIni)
  const totalTunggakan = iuran.filter((i) => i.status !== 'lunas').reduce((a, b) => a + Number(b.nominal), 0)
  const totalLunas = iuran.filter((i) => i.status === 'lunas').reduce((a, b) => a + Number(b.nominal), 0)

  if (loading) {
    return (
      <main className="min-h-screen bg-gradient-to-b from-[#073614] to-black text-white p-6 flex items-center justify-center">
        <p className="text-gray-400 animate-pulse">Memuat...</p>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-[#073614] to-black text-white p-6">
      <div className="max-w-2xl mx-auto animate-fadeIn">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3">
            <img src="/logo-srgm.png" alt="SRGM" className="w-12 h-12 object-contain" />
            <div>
              <h1 className="text-2xl font-black">
                <span className="text-[#D4AF37]">Member</span> SRGM
              </h1>
              <p className="text-gray-400 text-xs">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="flex items-center gap-2 px-3 py-2 border border-red-500/40 text-red-400 rounded-lg hover:bg-red-500/10 text-sm font-semibold"
          >
            <LogOut size={16} /> Logout
          </button>
        </div>

        {!anggota ? (
          <div className="glass rounded-2xl p-8 text-center">
            <p className="text-gray-300 mb-4">Data anggota belum terdaftar untuk akun ini.</p>
            <p className="text-sm text-gray-400 mb-6">
              Silakan lengkapi pendaftaran anggota terlebih dahulu.
            </p>
            <Link
              href="/anggota/daftar"
              className="inline-block px-6 py-3 bg-[#D4AF37] text-black font-bold rounded-xl"
            >
              Lengkapi Pendaftaran
            </Link>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-4 mb-6">
              <StatCard
                icon={iuranBulanIni?.status === 'lunas' ? <CheckCircle /> : <AlertCircle />}
                label={`Iuran ${periodeIni}`}
                value={iuranBulanIni?.status === 'lunas' ? 'LUNAS' : 'BELUM'}
                warna={iuranBulanIni?.status === 'lunas' ? 'text-green-400' : 'text-yellow-400'}
              />
              <StatCard
                icon={<Wallet />}
                label="Total Lunas"
                value={`Rp ${totalLunas.toLocaleString('id-ID')}`}
                warna="text-[#D4AF37]"
              />
            </div>

            {totalTunggakan > 0 && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-4 mb-6">
                <p className="text-red-400 text-sm font-semibold">
                  ⚠️ Total tunggakan: Rp {totalTunggakan.toLocaleString('id-ID')}
                </p>
                <p className="text-gray-400 text-xs mt-1">
                  Silakan bayar ke bendahara untuk melunasi.
                </p>
              </div>
            )}

            <div className="mb-6">
              <KartuAnggota anggota={anggota} />
            </div>

            <div className="glass rounded-2xl p-5 mb-6">
              <h2 className="text-lg font-bold text-[#D4AF37] mb-4 flex items-center gap-2">
                <Megaphone size={20} /> Pengumuman
              </h2>
              {pengumuman.length === 0 ? (
                <p className="text-gray-400 text-sm">Belum ada pengumuman</p>
              ) : (
                <div className="space-y-3">
                  {pengumuman.map((p) => (
                    <div key={p.id} className="border-l-2 border-[#D4AF37] pl-3">
                      <p className="font-semibold">{p.judul}</p>
                      <p className="text-gray-300 text-sm whitespace-pre-wrap mt-1">{p.isi}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(p.created_at).toLocaleDateString('id-ID', {
                          day: 'numeric', month: 'long', year: 'numeric',
                        })}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="glass rounded-2xl p-5">
              <h2 className="text-lg font-bold text-[#D4AF37] mb-4">Riwayat Pembayaran</h2>
              {iuran.length === 0 ? (
                <p className="text-gray-400 text-sm">Belum ada riwayat pembayaran</p>
              ) : (
                <div className="space-y-2">
                  {iuran.map((i) => (
                    <div key={i.id} className="flex justify-between items-center border-b border-white/10 pb-2">
                      <div>
                        <p className="font-semibold">{i.periode}</p>
                        <p className="text-xs text-gray-400">
                          {i.metode || '-'} • {i.tgl_bayar || '-'}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold">Rp {Number(i.nominal).toLocaleString('id-ID')}</p>
                        <span
                          className={`text-xs px-2 py-1 rounded ${
                            i.status === 'lunas'
                              ? 'bg-green-500/20 text-green-400'
                              : i.status === 'telat'
                              ? 'bg-red-500/20 text-red-400'
                              : 'bg-yellow-500/20 text-yellow-400'
                          }`}
                        >
                          {i.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </main>
  )
}

function StatCard({
  icon,
  label,
  value,
  warna,
}: {
  icon: React.ReactNode
  label: string
  value: string
  warna: string
}) {
  return (
    <div className="glass rounded-2xl p-5">
      <div className="text-[#D4AF37]">{icon}</div>
      <p className="text-sm text-gray-400 mt-2">{label}</p>
      <p className={`text-xl font-black mt-1 ${warna}`}>{value}</p>
    </div>
  )
}