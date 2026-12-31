import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { Suspense } from 'react'
import VerifikasiButton from './verifikasi-button'
import KartuAnggota from './kartu-anggota'

export const dynamic = 'force-dynamic'

export default async function AnggotaDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: anggota } = await supabase
    .from('anggota')
    .select('*')
    .eq('id', id)
    .maybeSingle()

  if (!anggota) {
    return (
      <main className="min-h-screen bg-black text-white p-6">
        <div className="max-w-4xl mx-auto">
          <Link href="/anggota" className="text-[#D4AF37] text-sm">← Kembali</Link>
          <p className="mt-6 text-gray-400">Anggota tidak ditemukan</p>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-black text-white p-6">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <Link href="/anggota" className="text-[#D4AF37] text-sm">← Kembali ke Daftar</Link>
        </div>

        <h1 className="text-3xl font-black mb-2">
          Detail <span className="text-[#D4AF37]">Anggota</span>
        </h1>
        <p className="font-mono text-gray-400 mb-6">{anggota.no_anggota}</p>

        <div className="grid md:grid-cols-2 gap-4 bg-white/5 border border-[#D4AF37]/30 rounded-2xl p-6">
          <Info label="Nama Lengkap" value={anggota.nama_lengkap} />
          <Info label="NIK" value={anggota.nik} />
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

        <div className="mt-6 flex gap-3">
          {anggota.status === 'pending' && <VerifikasiButton id={anggota.id} />}
          {anggota.status === 'aktif' && (
            <span className="px-4 py-2 bg-green-500/20 text-green-400 rounded-lg font-bold">
              ✓ Anggota Aktif
            </span>
          )}
        </div>

        <Suspense fallback={<div className="text-gray-400">Memuat kartu...</div>}>
          <KartuAnggota anggota={anggota} />
        </Suspense>
      </div>
    </main>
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