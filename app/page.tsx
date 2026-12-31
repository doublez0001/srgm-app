import Link from 'next/link'

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-[#073614] via-[#0E4D22] to-black text-white">
      <div className="max-w-5xl mx-auto px-6 py-20 text-center">
        <img
          src="/logo-srgm.png"
          alt="Logo SRGM"
          className="w-40 h-40 mx-auto mb-6 object-contain drop-shadow-[0_0_25px_rgba(212,175,55,0.5)]"
        />
        <h1 className="text-4xl md:text-6xl font-black tracking-tight">
          SOLIDARITAS <span className="text-[#D4AF37]">RIDERS</span> GARUDA
        </h1>
        <p className="text-[#F7E08B] tracking-[0.3em] mt-2">MANOKWARI</p>
        <p className="mt-6 text-gray-300 max-w-xl mx-auto">
          Sistem manajemen anggota, iuran bulanan, dan kas komunitas ojol Manokwari.
          Solid, Kompak, Transparan, Bermanfaat.
        </p>
        <div className="mt-10 flex gap-4 justify-center">
          <Link href="/register" className="px-6 py-3 bg-[#D4AF37] text-black font-bold rounded-xl">
            Daftar Anggota
          </Link>
          <Link href="/login" className="px-6 py-3 border-2 border-[#D4AF37] text-[#F7E08B] font-bold rounded-xl">
            Login Pengurus
          </Link>
        </div>
        <p className="mt-16 text-xs text-gray-500">
          © 2026 Solidaritas Riders Garuda Manokwari
        </p>
      </div>
    </main>
  )
}