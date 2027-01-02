'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createBrowserSupabase } from '@/lib/supabase/browser'
import Link from 'next/link'
import AdminNav from '../components/AdminNav'
import { Download, Calendar, Users, Wallet, Receipt } from 'lucide-react'

export default function AdminToolsPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [isAdmin, setIsAdmin] = useState(false)
  const [user, setUser] = useState<any>(null)
  const [bulan, setBulan] = useState('')
  const [proses, setProses] = useState('')
  const [pesan, setPesan] = useState('')

  useEffect(() => {
    setBulan(new Date().toISOString().slice(0, 7))
  }, [])

  useEffect(() => {
    async function load() {
      const supabase = createBrowserSupabase()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/login'); return }
      setUser(user)

      const { data: prof } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle()
      setIsAdmin(prof?.role === 'admin')
      setLoading(false)
    }
    load()
  }, [router])

  async function exportCSV(tabel: string) {
    setProses(tabel)
    setPesan('')
    const supabase = createBrowserSupabase()
    const { data, error } = await supabase.from(tabel).select('*')
    if (error) { setPesan(`Error export ${tabel}: ${error.message}`); setProses(''); return }

    if (!data || data.length === 0) {
      setPesan(`Tabel ${tabel} kosong.`)
      setProses('')
      return
    }

    const headers = Object.keys(data[0])
    const csv = [
      headers.join(','),
      ...data.map((row) => headers.map((h) => {
        const val = row[h]
        if (val === null || val === undefined) return ''
        const s = String(val)
        return s.includes(',') || s.includes('"') || s.includes('\n') ? `"${s.replace(/"/g, '""')}"` : s
      }).join(','))
    ].join('\n')

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `srgm-${tabel}-${new Date().toISOString().slice(0, 10)}.csv`
    link.click()
    URL.revokeObjectURL(link.href)

    setPesan(`✓ ${tabel} berhasil di-export (${data.length} baris)`)
    setProses('')
  }

  async function generateTagihan() {
    if (!bulan) { setPesan('Pilih bulan dulu'); return }
    setProses('generate')
    setPesan('')
    const supabase = createBrowserSupabase()
    const { data, error } = await supabase.rpc('generate_tagihan_bulanan', {
      p_periode: bulan,
      p_nominal: 15000,
    })
    if (error) {
      setPesan(`Error: ${error.message}`)
    } else {
      setPesan(`✓ Berhasil generate tagihan periode ${bulan} (${data} tagihan baru)`)
    }
    setProses('')
  }

  async function generateSetahun() {
    if (!bulan) { setPesan('Pilih bulan dulu'); return }
    const tahun = bulan.slice(0, 4)
    if (!confirm(`Generate tagihan untuk SEMUA bulan tahun ${tahun}?`)) return

    setProses('generate-tahun')
    setPesan('')
    const supabase = createBrowserSupabase()
    const { data, error } = await supabase.rpc('generate_tagihan_setahun', { p_tahun: tahun })
    if (error) {
      setPesan(`Error: ${error.message}`)
    } else {
      setPesan(`✓ Berhasil generate tagihan tahun ${tahun} (${data} tagihan baru)`)
    }
    setProses('')
  }

  if (loading) {
    return (
      <>
        <AdminNav />
        <main className="min-h-screen bg-gradient-to-b from-black via-[#041a0d] to-black text-white p-6">
          <div className="max-w-4xl mx-auto text-gray-400 animate-pulse">Memuat...</div>
        </main>
      </>
    )
  }

  if (!isAdmin) {
    return (
      <>
        <AdminNav />
        <main className="min-h-screen bg-gradient-to-b from-black via-[#041a0d] to-black text-white p-6">
          <div className="max-w-4xl mx-auto glass rounded-2xl p-8 text-center">
            <p className="text-red-400 font-semibold">Akses ditolak. Halaman ini hanya untuk admin.</p>
            <Link href="/dashboard" className="inline-block mt-4 text-[#D4AF37] hover:underline">
              ← Kembali ke Dashboard
            </Link>
          </div>
        </main>
      </>
    )
  }

  return (
    <>
      <AdminNav />
      <main className="min-h-screen bg-gradient-to-b from-black via-[#041a0d] to-black text-white p-6">
        <div className="max-w-4xl mx-auto animate-fadeIn">
          <div className="mb-6">
            <h1 className="text-3xl font-black">
              Admin <span className="text-[#D4AF37]">Tools</span>
            </h1>
            <p className="text-gray-400 text-sm">Backup data & generate tagihan iuran</p>
          </div>

          {pesan && (
            <div className={`mb-6 p-4 rounded-xl border text-sm ${
              pesan.startsWith('✓')
                ? 'bg-green-500/10 border-green-500/30 text-green-300'
                : 'bg-red-500/10 border-red-500/30 text-red-300'
            }`}>
              {pesan}
            </div>
          )}

          <div className="glass rounded-2xl p-6 mb-6">
            <h2 className="text-xl font-bold text-[#D4AF37] mb-4 flex items-center gap-2">
              <Download size={20} /> Backup Data (Export CSV)
            </h2>
            <p className="text-gray-400 text-sm mb-4">
              Unduh data tabel sebagai CSV — simpan ke Google Drive / laptop untuk backup.
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { tabel: 'anggota', label: 'Anggota', icon: Users },
                { tabel: 'iuran', label: 'Iuran', icon: Receipt },
                { tabel: 'kas_transaksi', label: 'Kas', icon: Wallet },
                { tabel: 'profiles', label: 'Profiles', icon: Users },
              ].map((t) => {
                const Icon = t.icon
                return (
                  <button
                    key={t.tabel}
                    onClick={() => exportCSV(t.tabel)}
                    disabled={proses === t.tabel}
                    className="flex flex-col items-center gap-2 p-4 border border-[#D4AF37]/30 rounded-xl hover:bg-[#D4AF37]/10 transition disabled:opacity-50"
                  >
                    <Icon size={24} className="text-[#D4AF37]" />
                    <span className="font-semibold text-sm">{t.label}</span>
                    <span className="text-xs text-gray-400">
                      {proses === t.tabel ? 'Menyiapkan...' : 'Export CSV'}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="glass rounded-2xl p-6 mb-6">
            <h2 className="text-xl font-bold text-[#D4AF37] mb-4 flex items-center gap-2">
              <Calendar size={20} /> Generate Tagihan Iuran
            </h2>
            <p className="text-gray-400 text-sm mb-4">
              Buat tagihan otomatis untuk semua anggota aktif (Rp 15.000/bulan).
              Tagihan yang sudah ada tidak akan dobel.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 mb-3">
              <input
                type="month"
                value={bulan}
                onChange={(e) => setBulan(e.target.value)}
                className="flex-1 px-4 py-3 bg-black border border-white/20 rounded-lg text-white"
              />
              <button
                onClick={generateTagihan}
                disabled={proses === 'generate'}
                className="px-6 py-3 bg-[#D4AF37] text-black font-bold rounded-lg hover:bg-[#F7E08B] transition disabled:opacity-50"
              >
                {proses === 'generate' ? 'Memproses...' : 'Generate Tagihan'}
              </button>
            </div>
            <button
              onClick={generateSetahun}
              disabled={proses === 'generate-tahun'}
              className="w-full px-6 py-3 bg-[#0E4D22] text-white font-bold rounded-lg hover:bg-[#0a3a1a] transition disabled:opacity-50"
            >
              {proses === 'generate-tahun' ? 'Memproses...' : '📅 Generate Setahun (Jan–Des)'}
            </button>
            <p className="text-xs text-gray-500 mt-3">
              💡 Setelah generate, tagihan muncul di halaman <Link href="/iuran" className="text-[#D4AF37] hover:underline">Iuran</Link> dengan status <code>belum</code>.
            </p>
          </div>

          <div className="glass rounded-2xl p-6">
            <h2 className="text-xl font-bold text-[#D4AF37] mb-4">📋 Panduan Singkat</h2>
            <ul className="text-sm text-gray-300 space-y-2">
              <li><strong>Backup:</strong> Klik tombol Export CSV tiap tabel → simpan ke Google Drive/laptop. Lakukan rutin (mingguan).</li>
              <li><strong>Generate Tagihan:</strong> Pilih bulan → klik Generate → tagihan muncul di /iuran untuk semua anggota aktif.</li>
              <li><strong>Verifikasi Anggota:</strong> Buka /anggota → Detail → klik Verifikasi (jika masih pending).</li>
              <li><strong>Catat Pembayaran:</strong> Buka /iuran/bayar → pilih anggota → isi jumlah bulan → submit.</li>
            </ul>
          </div>
        </div>
      </main>
    </>
  )
}