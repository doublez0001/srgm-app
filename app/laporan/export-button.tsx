'use client'

import { useState } from 'react'

export default function ExportButton({
  anggota,
  iuran,
  kas,
}: {
  anggota: any[]
  iuran: any[]
  kas: any[]
}) {
  const [loading, setLoading] = useState(false)

  async function exportExcel() {
    setLoading(true)
    try {
      const XLSX = await import('xlsx')

      const wb = XLSX.utils.book_new()

      // Sheet Anggota
      const wsAnggota = XLSX.utils.json_to_sheet(
        anggota.map((a) => ({
          'No Anggota': a.no_anggota,
          Nama: a.nama_lengkap,
          NIK: a.nik,
          'No HP': a.no_hp,
          Alamat: a.alamat,
          Kecamatan: a.kecamatan,
          Ojol: a.jenis_ojol,
          Plat: a.plat_nomor,
          Status: a.status,
        }))
      )
      XLSX.utils.book_append_sheet(wb, wsAnggota, 'Anggota')

      // Sheet Iuran
      const wsIuran = XLSX.utils.json_to_sheet(
        iuran.map((i) => ({
          Periode: i.periode,
          Nominal: i.nominal,
          Status: i.status,
          Metode: i.metode || '-',
          'Tgl Bayar': i.tgl_bayar || '-',
        }))
      )
      XLSX.utils.book_append_sheet(wb, wsIuran, 'Iuran')

      // Sheet Kas
      const wsKas = XLSX.utils.json_to_sheet(
        kas.map((k) => ({
          Tanggal: k.tanggal,
          Tipe: k.tipe,
          Kategori: k.kategori,
          Nominal: k.nominal,
          Keterangan: k.keterangan || '-',
        }))
      )
      XLSX.utils.book_append_sheet(wb, wsKas, 'Kas')

      XLSX.writeFile(wb, `Laporan-SRGM-${new Date().toISOString().slice(0, 10)}.xlsx`)
    } catch (err) {
      alert('Gagal export: ' + (err instanceof Error ? err.message : 'unknown'))
    } finally {
      setLoading(false)
    }
  }

  function exportPDF() {
    window.print()
  }

  return (
    <div className="flex gap-3">
      <button
        onClick={exportExcel}
        disabled={loading}
        className="px-4 py-2 bg-[#D4AF37] text-black font-bold rounded-lg disabled:opacity-50"
      >
        {loading ? 'Menyiapkan...' : '📊 Export Excel'}
      </button>
      <button
        onClick={exportPDF}
        className="px-4 py-2 border-2 border-[#D4AF37] text-[#D4AF37] font-bold rounded-lg hover:bg-[#D4AF37]/10"
      >
        🖨 Print / PDF
      </button>
    </div>
  )
}