'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function handleLogin(e: React.FormEvent) {
  e.preventDefault()
  console.log('1. HANDLER DIPANGGIL')
  setLoading(true)
  setError('')

  const supabase = createClient()
  console.log('2. CLIENT:', !!supabase)

  try {
    console.log('3. MULAI SIGNIN')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    console.log('4. SIGNIN RESULT:', error)

    if (error) {
      setError(error.message)
      return
    }

    window.location.href = '/dashboard'
  } catch (err) {
    console.log('5. CATCH ERROR:', err)
    setError(err instanceof Error ? err.message : 'Login gagal, coba lagi')
  } finally {
    setLoading(false)
  }
}async function handleLogin(e: React.FormEvent) {
  e.preventDefault()
  console.log('1. HANDLER DIPANGGIL')
  setLoading(true)
  setError('')

  const supabase = createClient()
  console.log('2. CLIENT:', !!supabase)

  try {
    console.log('3. MULAI SIGNIN')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    console.log('4. SIGNIN RESULT:', error)

    if (error) {
      setError(error.message)
      return
    }

    window.location.href = '/dashboard'
  } catch (err) {
    console.log('5. CATCH ERROR:', err)
    setError(err instanceof Error ? err.message : 'Login gagal, coba lagi')
  } finally {
    setLoading(false)
  }
}

  return (
    <main className="min-h-screen bg-gradient-to-b from-[#073614] to-black flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-white/5 border border-[#D4AF37]/30 rounded-2xl p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-black text-white">
            Login <span className="text-[#D4AF37]">SRGM</span>
          </h1>
          <p className="text-gray-400 text-sm mt-2">Masuk ke sistem komunitas</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm text-gray-300 mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-3 rounded-xl bg-black/40 border border-gray-700 text-white focus:border-[#D4AF37] outline-none"
              placeholder="nama@email.com"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-300 mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-4 py-3 rounded-xl bg-black/40 border border-gray-700 text-white focus:border-[#D4AF37] outline-none"
              placeholder="••••••••"
            />
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/40 text-red-300 text-sm px-4 py-2 rounded-xl">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-[#D4AF37] text-black font-bold rounded-xl hover:bg-[#F7E08B] transition disabled:opacity-50"
          >
            {loading ? 'Memproses...' : 'Masuk'}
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