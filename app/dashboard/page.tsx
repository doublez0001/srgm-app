import { Suspense } from 'react'
import DashboardContent from './dashboard-content'

export default function DashboardPage() {
  return (
    <main className="min-h-screen bg-black text-white p-6">
      <div className="max-w-6xl mx-auto">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-black">
              Dashboard <span className="text-[#D4AF37]">SRGM</span>
            </h1>
            <p className="text-gray-400 text-sm">Memuat data...</p>
          </div>
        </header>

        <Suspense fallback={<div className="text-gray-400">Memuat dashboard...</div>}>
          <DashboardContent />
        </Suspense>
      </div>
    </main>
  )
}