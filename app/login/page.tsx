import Link from 'next/link'
import { signInAction } from './actions'

export const instant = false

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const params = await searchParams
  const errorMessage = params.error

  return (
    <main className="min-h-screen bg-gradient-to-b from-[#073614] to-black flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-white/5 border border-[#D4AF37]/30 rounded-2xl p-8">
        <div className="text-center mb-8">
          <img
            src="/logo-srgm.png"
            alt="Logo SRGM"
            className="w-24 h-24 mx-auto mb-4 object-contain"
          />
          <h1 className="text-3xl font-black text-white">
            Login <span className="text-[#D4AF37]">SRGM</span>
          </h1>
          <p className="text-gray-400 text-sm mt-2">Masuk ke sistem komunitas</p>
        </div>

        {errorMessage && (
          <div className="mb-4 bg-red-500/10 border border-red-500/40 text-red-300 text-sm px-4 py-2 rounded-xl">
            {errorMessage}
          </div>
        )}

        <form action={signInAction} className="space-y-4">
          <div>
            <label className="block text-sm text-gray-300 mb-1">Email</label>
            <input
              name="email"
              type="email"
              required
              className="w-full px-4 py-3 rounded-xl bg-black/40 border border-gray-700 text-white focus:border-[#D4AF37] outline-none"
              placeholder="nama@email.com"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-300 mb-1">Password</label>
            <input
              name="password"
              type="password"
              required
              className="w-full px-4 py-3 rounded-xl bg-black/40 border border-gray-700 text-white focus:border-[#D4AF37] outline-none"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-[#D4AF37] text-black font-bold rounded-xl hover:bg-[#F7E08B] transition"
          >
            Masuk
          </button>
        </form>

        <p className="text-center text-gray-400 text-sm mt-6">
          Belum punya akun?{' '}
          <Link href="/register" className="text-[#D4AF37] font-bold">
            Daftar Anggota
          </Link>
        </p>
      </div>
    </main>
  )
}