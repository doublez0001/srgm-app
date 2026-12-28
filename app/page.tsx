import Link from 'next/link'

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-[#073614] via-[#0E4D22] to-black text-white">
      <div className="max-w-5xl mx-auto px-6 py-20 text-center">
        <div className="w-32 h-32 mx-auto mb-6 rounded-full bg-gradient-to-br from-[#D4AF37] to-[#AA7C11] flex items-center justify-center text-5xl">
          🦅
        </div>
        <h1 className="text-4xl md:text-6xl font-black tracking-tight">
          SOLIDARITAS <span className="text-[#D4AF37]">RIDERS</span>
        </h1>
        <h2 className="text-2xl md:text-4xl font-black tracking-tight">
          GARUDA <span className="text-[#F7E08B]">MANOKWARI</span>
        </h2>
        <p className="mt-6 text-gray-300 max-w-xl mx-auto">
          Sistem manajemen anggota, iuran bulanan, dan kas komunitas ojol Manokwari.
          Solid, Kompak, Transparan, Bermanfaat.
        </p>
        <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/register"
            className="px-8 py-3 bg-[#D4AF37] text-black font-bold rounded-xl hover:bg-[#F7E08B] transition"
          >
            Daftar Anggota
          </Link>
          <Link
            href="/login"
            className="px-8 py-3 border-2 border-[#D4AF37] text-[#F7E08B] font-bold rounded-xl hover:bg-[#D4AF37]/10 transition"
          >
            Login Pengurus
          </Link>
        </div>
        <p className="mt-12 text-sm text-gray-500">
          © 2025 Solidaritas Riders Garuda Manokwari
        </p>
      </div>
    </main>
  )
}