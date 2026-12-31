'use client'

import { useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export default function RegisterPage() {
  const [nama, setNama] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')

    const supabase = createClient()

    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { nama_lengkap: nama },
        },
      })

      if (error) {
        setError(error.message)
        return
      }

      setSuccess('Pendaftaran berhasil! Silakan cek email atau langsung login.')
      setTimeout(() => {
        window.location.href = '/login'
      }, 2000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Pendaftaran gagal')
    } finally {
      setLoading(false)
    }
  }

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
            Daftar <span className="text-[#D4AF37]">Anggota</span>
          </h1>
          <p className="text-gray-400 text-sm mt-2">
            Gabung Solidaritas Riders Garuda Manokwari
          </p>
        </div>

        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="block text-sm text-gray-300 mb-1">Nama Lengkap</label>
            <input
              type="text"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              required
              className="w-full px-4 py-3 rounded-xl bg-black/40 border border-gray-700 text-white focus:border-[#D4AF37] outline-none"
              placeholder="Nama lengkap"
            />
          </div>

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
              minLength={6}
              className="w-full px-4 py-3 rounded-xl bg-black/40 border border-gray-700 text-white focus:border-[#D4AF37] outline-none"
              placeholder="Minimal 6 karakter"
            />
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/40 text-red-300 text-sm px-4 py-2 rounded-xl">
              {error}
            </div>
          )}

          {success && (
            <div className="bg-green-500/10 border border-green-500/40 text-green-300 text-sm px-4 py-2 rounded-xl">
              {success}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-[#D4AF37] text-black font-bold rounded-xl hover:bg-[#F7E08B] transition disabled:opacity-50"
          >
            {loading ? 'Memproses...' : 'Daftar Sekarang'}
          </button>
        </form>

        <p className="text-center text-gray-400 text-sm mt-6">
          Sudah punya akun?{' '}
          <Link href="/login" className="text-[#D4AF37] font-bold">
            Login
          </Link>
        </p>
      </div>
    </main>
  )
}