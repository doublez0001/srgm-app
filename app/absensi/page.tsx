'use client'

import { useEffect, useState } from 'react'
import { createBrowserSupabase } from '@/lib/supabase/browser'
import AdminNav from '../components/AdminNav'
import { QrCode, CheckCircle, Plus } from 'lucide-react'

export default function AbsensiPage() {
  const [loading, setLoading] = useState(true)
  const [anggota, setAnggota] = useState<any[]>([])
  const [absensi, setAbsensi] = useState<any[]>([])
  const [kegiatan, setKegiatan] = useState('Kopdar SRGM')
  const [inputQR, setInputQR] = useState('')
  const [pesan, setPesan] = useState('')

  useEffect(() => {
    async function load() {
      const supabase = createBrowserSupabase()
      const [{ data: a }, { data: ab }] = await Promise.all([
        supabase.from('anggota').select('*').eq('status', 'aktif').order('no_anggota'),
        supabase.from('absensi').select('*').order('created_at', { ascending: false }).limit(20),
      ])
      setAnggota(a ?? [])
      setAbsensi(ab ?? [])
      setLoading(false)
    }
    load()
  }, [])

  async function tandaiAbsen() {
    if (!inputQR.trim()) {
      setPesan('❌ Input QR kosong')
      return
    }
    setPesan('')

    const parts = inputQR.split('|')
    const noAnggota = parts[1]

    if (!noAnggota) {
      setPesan('❌ Format QR tidak valid. Harus: SRGM|SRGM-2027-0001|Nama|NIK')
      return
    }

    const supabase = createBrowserSupabase()
    const { data: anggotaData } = await supabase
      .from('anggota')
      .select('*')
      .eq('no_anggota', noAnggota)
      .maybeSingle()

    if (!anggotaData) {
      setPesan(`❌ Anggota dengan no ${noAnggota} tidak ditemukan`)
      return
    }

    const { error } = await supabase.from('absensi').insert({
      anggota_id: anggotaData.id,
      kegiatan,
    })

    if (error) {
      setPesan('❌ Gagal: ' + error.message)
    } else {
      setPesan(`✓ ${anggotaData.nama_lengkap} (${anggotaData.no_anggota}) tercatat hadir`)
      setInputQR('')

      const { data: ab } = await supabase
        .from('absensi')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(20)
      setAbsensi(ab ?? [])
    }
  }

  if (loading) {
    return (
      <>
        <AdminNav />
        <main className="min-h-screen bg-gradient-to-b from-black via-[#041a0d] to-black text-white p-6 flex items-center justify-center">
          <p className="text-gray-400 animate-pulse">Memuat...</p>
        </main>
      </>
    )
  }

  return (
    <>
      <AdminNav />
      <main className="min-h-screen bg-gradient-to-b from-black via-[#041a0d] to-black text-white p-6">
        <div className="max-w-4xl mx-auto animate-fadeIn">
          <h1 className="text-3xl font-black mb-6">
            <span className="text-[#D4AF37]">Absensi</span> Kegiatan
          </h1>

          {pesan && (
            <div className={`mb-4 p-4 rounded-xl border text-sm ${
              pesan.startsWith('✓')
                ? 'bg-green-500/10 border-green-500/30 text-green-300'
                : 'bg-red-500/10 border-red-500/30 text-red-300'
            }`}>
              {pesan}
            </div>
          )}

          <div className="glass rounded-2xl p-6 mb-6">
            <h2 className="text-lg font-bold text-[#D4AF37] mb-4 flex items-center gap-2">
              <QrCode size={20} /> Scan / Input QR Anggota
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">Nama Kegiatan</label>
                <input
                  value={kegiatan}
                  onChange={(e) => setKegiatan(e.target.value)}
                  className="w-full px-3 py-2 bg-black border border-white/20 rounded-lg text-white"
                  placeholder="Mis: Kopdar SRGM Januari 2027"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-1">
                  Hasil Scan QR (paste di sini)
                </label>
                <textarea
                  value={inputQR}
                  onChange={(e) => setInputQR(e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2 bg-black border border-white/20 rounded-lg text-white font-mono text-xs"
                  placeholder="SRGM|SRGM-2027-0001|Nama|NIK"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Tip: scan QR kartu anggota pakai aplikasi scanner HP, lalu paste hasilnya di sini
                </p>
              </div>

              <button
                onClick={tandaiAbsen}
                className="flex items-center gap-2 px-6 py-3 bg-[#D4AF37] text-black font-bold rounded-lg hover:bg-[#F7E08B] transition"
              >
                <Plus size={18} /> Tandai Hadir
              </button>
            </div>
          </div>

          <div className="glass rounded-2xl p-6">
            <h2 className="text-lg font-bold text-[#D4AF37] mb-4 flex items-center gap-2">
              <CheckCircle size={20} /> Riwayat Absensi (Terbaru)
            </h2>

            {absensi.length === 0 ? (
              <p className="text-gray-400 text-sm">Belum ada absensi tercatat</p>
            ) : (
              <div className="space-y-2">
                {absensi.map((ab) => {
                  const a = anggota.find((x) => x.id === ab.anggota_id)
                  return (
                    <div key={ab.id} className="flex justify-between items-center border-b border-white/10 pb-2">
                      <div>
                        <p className="font-semibold">{a?.nama_lengkap ?? '-'}</p>
                        <p className="text-xs text-gray-400">{a?.no_anggota ?? '-'}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm">{ab.kegiatan}</p>
                        <p className="text-xs text-gray-400">{ab.tanggal}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </main>
    </>
  )
}