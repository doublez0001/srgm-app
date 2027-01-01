'use client'

import { useEffect, useState } from 'react'
import QRCode from 'qrcode'

export default function ContohKartuPage() {
  const [qrUrl, setQrUrl] = useState('')

  const anggota = {
    no_anggota: 'SRGM-2025-00127',
    nama_lengkap: 'Nama Anggota',
    nik: '9202012505840001',
    berlaku_sampai: '12 / 2027',
  }

  useEffect(() => {
    QRCode.toDataURL(
      `SRGM|${anggota.no_anggota}|${anggota.nama_lengkap}|${anggota.nik}`,
      { width: 240, margin: 1, color: { dark: '#0E4D22', light: '#FFFFFF' } }
    ).then(setQrUrl)
  }, [])

  return (
    <main className="min-h-screen bg-gray-100 flex items-center justify-center p-10">
      <div className="kartu-wrapper">
        <div className="kartu-anggota">
          <svg className="kartu-pattern" viewBox="0 0 856 540" preserveAspectRatio="none">
            <defs>
              <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#F7E08B" />
                <stop offset="50%" stopColor="#D4AF37" />
                <stop offset="100%" stopColor="#AA7C11" />
              </linearGradient>
              <linearGradient id="greenGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#0E4D22" />
                <stop offset="100%" stopColor="#041a0d" />
              </linearGradient>
            </defs>
            <rect width="856" height="540" fill="url(#greenGrad)" />
            <path d="M 300 60 Q 550 200 856 140" stroke="url(#goldGrad)" strokeWidth="2.5" fill="none" opacity="0.7" />
            <path d="M 300 140 Q 600 260 856 220" stroke="url(#goldGrad)" strokeWidth="2" fill="none" opacity="0.5" />
            <path d="M 300 220 Q 620 320 856 300" stroke="url(#goldGrad)" strokeWidth="1.5" fill="none" opacity="0.4" />
            <path d="M 300 300 Q 580 400 856 360" stroke="url(#goldGrad)" strokeWidth="3" fill="none" opacity="0.6" />
            <path d="M 300 380 Q 620 470 856 440" stroke="url(#goldGrad)" strokeWidth="2" fill="none" opacity="0.5" />
            {Array.from({ length: 30 }).map((_, i) => (
              <circle key={i} cx={620 + (i % 6) * 22} cy={40 + Math.floor(i / 6) * 22} r="1.5" fill="#D4AF37" opacity="0.4" />
            ))}
          </svg>

          <div className="kartu-logo">
            <img src="/logo-srgm.png" alt="Logo SRGM" />
          </div>

          <div className="kartu-judul">
            <p className="kartu-judul-top">SOLIDARITAS</p>
            <p className="kartu-judul-main">RIDERS</p>
            <p className="kartu-judul-sub">GARUDA</p>
            <p className="kartu-judul-bottom">MANOKWARI</p>
          </div>

          <div className="kartu-label">
            <p>MEMBER CARD</p>
            <p>EDISI 2025</p>
          </div>

          <div className="kartu-kartu-label">
            <p>KARTU ANGGOTA</p>
            <p className="kartu-srgm">
              SRGM<span>• Member Card</span>
            </p>
          </div>

          <div className="kartu-data">
            <div>
              <p className="kartu-data-label">NAMA</p>
              <p className="kartu-data-value">{anggota.nama_lengkap}</p>
            </div>
            <div>
              <p className="kartu-data-label">NOMOR ANGGOTA</p>
              <p className="kartu-data-value kartu-mono">{anggota.no_anggota}</p>
            </div>
            <div>
              <p className="kartu-data-label">BERLAKU S/D</p>
              <p className="kartu-data-value">{anggota.berlaku_sampai}</p>
            </div>
          </div>

          <div className="kartu-kanan-bawah">
            <svg className="kartu-chip" viewBox="0 0 60 46">
              <rect x="2" y="2" width="56" height="42" rx="6" fill="url(#goldGrad)" />
              <rect x="8" y="8" width="16" height="12" rx="2" fill="#AA7C11" opacity="0.5" />
              <rect x="36" y="8" width="16" height="12" rx="2" fill="#AA7C11" opacity="0.5" />
              <rect x="8" y="26" width="16" height="12" rx="2" fill="#AA7C11" opacity="0.5" />
              <rect x="36" y="26" width="16" height="12" rx="2" fill="#AA7C11" opacity="0.5" />
            </svg>

            <div className="kartu-hologram" />

            <div className="kartu-qr">
              {qrUrl ? <img src={qrUrl} alt="QR Anggota" /> : <div className="kartu-qr-placeholder" />}
            </div>
          </div>

          <div className="kartu-footer">
            <p className="kartu-footer-url">www.srgm.or.id</p>
            <p className="kartu-footer-tagline">BERSAMA • BERTUMBUH • BERMANFAAT</p>
          </div>
        </div>
      </div>
    </main>
  )
}