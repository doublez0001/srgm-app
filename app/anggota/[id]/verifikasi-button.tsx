'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

export default function VerifikasiButton({ id }: { id: string }) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function verifikasi() {
    setLoading(true)
    const supabase = createClient()

    const { error } = await supabase
      .from('anggota')
      .update({ status: 'aktif' })
      .eq('id', id)

    if (error) {
      alert('Gagal verifikasi: ' + error.message)
    } else {
      router.refresh()
    }
    setLoading(false)
  }

  return (
    <button
      onClick={verifikasi}
      disabled={loading}
      className="px-6 py-2 bg-[#D4AF37] text-black font-bold rounded-lg hover:bg-[#c4a030] disabled:opacity-50"
    >
      {loading ? 'Memproses...' : '✓ Verifikasi Anggota'}
    </button>
  )
}