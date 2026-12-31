import { Suspense } from 'react'
import AnggotaDetailClient from './detail-client'

export const instant = false

export default function AnggotaDetailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-black text-white p-6">Memuat...</div>}>
      <AnggotaDetailClient />
    </Suspense>
  )
}