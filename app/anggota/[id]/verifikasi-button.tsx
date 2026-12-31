'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createBrowserSupabase } from '@/lib/supabase/browser'

export default function VerifikasiButton({ id }: { id: string }) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function verifikasi() {
    setLoading(true)
    const supabase = createBrowserSupabase()
    const { error } = await supabase.from('anggota').update({ status: 'aktif' }).eq('id', id)

    if (error) {
      alert('Gagal verifikasi: ' + error.message)
    } else {
      router.refresh()
      window.location.reload()
    }
    setLoading(false)
  }

  return (
    <button
      onClick={verifikasi}
      disabled={loading}
      className="px-6 py-2 bg-[#D4AF37] text-black font-bold rounded-lg hover:bg-[#F7E08B] transition disabled:opacity-50"
    >
      {loading ? 'Memproses...' : '✓ Verifikasi Anggota'}
    </button>
  )
}