'use client'

import { useEffect, useState } from 'react'
import QRCode from 'qrcode'

export default function KartuAnggota({
  anggota,
}: {
  anggota: {
    id: string
    no_anggota: string
    nama_lengkap: string
    nik: string
    jenis_ojol: string
    plat_nomor: string
    merk_motor: string
    kecamatan: string
    status: string
  }
}) {
  const [qrUrl, setQrUrl] = useState('')

  useEffect(() => {
    QRCode.toDataURL(
      `SRGM|${anggota.no_anggota}|${anggota.nama_lengkap}|${anggota.nik}`,
      { width: 160, margin: 1, color: { dark: '#0E4D22', light: '#FFFFFF' } }
    ).then(setQrUrl)
  }, [anggota])

  return (
    <div className="mt-8">
      <h2 className="text-xl font-bold mb-4">Kartu Anggota Digital</h2>

      <div className="w-full max-w-md bg-gradient-to-br from-[#0E4D22] via-[#073614] to-black border-2 border-[#D4AF37] rounded-2xl p-5 text-white shadow-xl">
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center gap-3">
            <img
              src="/logo-srgm.png"
              alt="Logo SRGM"
              className="w-12 h-12 object-contain"
            />
            <div>
              <p className="text-xs text-[#F7E08B] tracking-widest">
                SOLIDARITAS RIDERS GARUDA
              </p>
              <p className="text-xs text-[#F7E08B] tracking-widest">MANOKWARI</p>
            </div>
          </div>
          <span
            className={`px-2 py-1 rounded text-xs font-bold ${
              anggota.status === 'aktif'
                ? 'bg-green-500/20 text-green-400'
                : 'bg-yellow-500/20 text-yellow-400'
            }`}
          >
            {anggota.status.toUpperCase()}
          </span>
        </div>

        <div className="flex gap-4 items-center">
          <div className="bg-white p-2 rounded-lg">
            {qrUrl ? (
              <img src={qrUrl} alt="QR Anggota" className="w-24 h-24" />
            ) : (
              <div className="w-24 h-24 bg-gray-200 animate-pulse rounded" />
            )}
          </div>

          <div className="flex-1 min-w-0">
            <p className="text-xs text-gray-300">No. Anggota</p>
            <p className="font-mono text-[#D4AF37] text-sm mb-2">{anggota.no_anggota}</p>

            <p className="text-xs text-gray-300">Nama</p>
            <p className="font-bold text-lg truncate">{anggota.nama_lengkap}</p>

            <p className="text-xs text-gray-300 mt-2">Jenis Ojol</p>
            <p className="text-sm">{anggota.jenis_ojol}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 mt-4 text-xs">
          <div>
            <p className="text-gray-300">Plat Nomor</p>
            <p className="font-mono">{anggota.plat_nomor}</p>
          </div>
          <div>
            <p className="text-gray-300">Kecamatan</p>
            <p>{anggota.kecamatan}</p>
          </div>
          <div>
            <p className="text-gray-300">Merk Motor</p>
            <p>{anggota.merk_motor}</p>
          </div>
          <div>
            <p className="text-gray-300">NIK</p>
            <p className="font-mono text-xs">{anggota.nik}</p>
          </div>
        </div>

        <p className="text-center text-[10px] text-gray-400 mt-4">
          Kartu ini milik SRGM — scan QR untuk verifikasi keanggotaan
        </p>
      </div>
    </div>
  )
}