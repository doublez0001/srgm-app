'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { createBrowserSupabase } from '@/lib/supabase/browser'
import { sensorNIK } from '@/lib/utils'
import AdminNav from '../../components/AdminNav'
import VerifikasiButton from './verifikasi-button'
import KartuAnggota from './kartu-anggota'

export default function AnggotaDetailClient() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string
  const [loading, setLoading] = useState(true)
  const [anggota, setAnggota] = useState<any>(null)

  useEffect(() => {
    async function load() {
      const supabase = createBrowserSupabase()
      const { data } = await supabase.from('anggota').select('*').eq('id', id).maybeSingle()
      setAnggota(data)
      setLoading(false)
    }
    load()
  }, [id])

  function bayarCepat() {
    if (anggota?.status !== 'aktif') {
      alert('Verifikasi anggota dulu sebelum bayar iuran')
      return
    }
    router.push(`/iuran/bayar?anggota=${anggota.id}`)
  }

  return (
    <>
      <AdminNav />
      <main className="min-h-screen bg-gradient-to-b from-black via-[#041a0d] to-black text-white p-6">
        <div className="max-w-4xl mx-auto animate-fadeIn">
          <div className="mb-6">
            <Link href="/anggota" className="text-[#D4AF37] text-sm hover:underline">
              ← Kembali ke Daftar
            </Link>
          </div>

          {loading ? (
            <div className="glass rounded-2xl p-8 text-center text-gray-400 animate-pulse">Memuat...</div>
          ) : !anggota ? (
            <div className="glass rounded-2xl p-8 text-center text-gray-400">Anggota tidak ditemukan</div>
          ) : (
            <>
              <h1 className="text-3xl font-black mb-2">
                Detail <span className="text-[#D4AF37]">Anggota</span>
              </h1>
              <p className="font-mono text-[#D4AF37] mb-6">{anggota.no_anggota}</p>

              <div className="glass rounded-2xl p-6 grid md:grid-cols-2 gap-4">
                <Info label="Nama Lengkap" value={anggota.nama_lengkap} />
                <Info label="NIK" value={sensorNIK(anggota.nik)} />
                <Info label="No HP" value={anggota.no_hp} />
                <Info label="Email" value={anggota.email || '-'} />
                <Info label="Alamat" value={anggota.alamat} />
                <Info label="Kecamatan" value={anggota.kecamatan} />
                <Info label="Jenis Ojol" value={anggota.jenis_ojol} />
                <Info label="Plat Nomor" value={anggota.plat_nomor} />
                <Info label="Merk Motor" value={anggota.merk_motor} />
                <Info label="No SIM" value={anggota.no_sim || '-'} />
                <Info label="Tgl Daftar" value={anggota.tgl_daftar} />
                <Info label="Status" value={anggota.status} />
              </div>

              <div className="mt-6 flex gap-3 flex-wrap">
                {anggota.status === 'pending' && <VerifikasiButton id={anggota.id} />}
                {anggota.status === 'aktif' && (
                  <>
                    <span className="px-4 py-2 bg-green-500/20 text-green-400 rounded-lg font-bold">
                      ✓ Anggota Aktif
                    </span>
                    <button
                      onClick={bayarCepat}
                      className="px-6 py-2 bg-green-500 text-black font-bold rounded-lg hover:bg-green-400 transition"
                    >
                      💰 Bayar Iuran
                    </button>
                  </>
                )}
              </div>

              <KartuAnggota anggota={anggota} />
            </>
          )}
        </div>
      </main>
    </>
  )
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-sm text-gray-400">{label}</p>
      <p className="text-white font-semibold">{value}</p>
    </div>
  )
}