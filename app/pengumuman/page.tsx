'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createBrowserSupabase } from '@/lib/supabase/browser'
import AdminNav from '../components/AdminNav'
import { Megaphone, Trash2, Plus } from 'lucide-react'

export default function PengumumanPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [isAdmin, setIsAdmin] = useState(false)
  const [list, setList] = useState<any[]>([])
  const [judul, setJudul] = useState('')
  const [isi, setIsi] = useState('')
  const [proses, setProses] = useState(false)

  useEffect(() => {
    async function load() {
      const supabase = createBrowserSupabase()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/login'); return }

      const { data: prof } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle()
      setIsAdmin(prof?.role === 'admin')

      const { data } = await supabase.from('pengumuman').select('*').order('created_at', { ascending: false })
      setList(data ?? [])
      setLoading(false)
    }
    load()
  }, [router])

  async function tambah(e: React.FormEvent) {
    e.preventDefault()
    setProses(true)
    const supabase = createBrowserSupabase()
    const { data: { user } } = await supabase.auth.getUser()
    const { error } = await supabase.from('pengumuman').insert({
      judul,
      isi,
      created_by: user?.id,
    })
    if (error) {
      alert('Gagal: ' + error.message)
    } else {
      setJudul(''); setIsi('')
      const { data } = await supabase.from('pengumuman').select('*').order('created_at', { ascending: false })
      setList(data ?? [])
    }
    setProses(false)
  }

  async function hapus(id: string) {
    if (!confirm('Hapus pengumuman ini?')) return
    const supabase = createBrowserSupabase()
    await supabase.from('pengumuman').delete().eq('id', id)
    setList(list.filter((p) => p.id !== id))
  }

  if (loading) return <><AdminNav /><main className="min-h-screen bg-black text-white p-6">Memuat...</main></>

  if (!isAdmin) {
    return (
      <>
        <AdminNav />
        <main className="min-h-screen bg-black text-white p-6">
          <div className="max-w-4xl mx-auto glass rounded-2xl p-8 text-center text-red-400">
            Akses ditolak. Halaman ini hanya untuk admin.
          </div>
        </main>
      </>
    )
  }

  return (
    <>
      <AdminNav />
      <main className="min-h-screen bg-gradient-to-b from-black via-[#041a0d] to-black text-white p-6">
        <div className="max-w-4xl mx-auto animate-fadeIn">
          <h1 className="text-3xl font-black mb-6">
            <span className="text-[#D4AF37]">Pengumuman</span>
          </h1>

          <form onSubmit={tambah} className="glass rounded-2xl p-6 mb-6 space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Judul</label>
              <input
                value={judul}
                onChange={(e) => setJudul(e.target.value)}
                required
                className="w-full px-3 py-2 bg-black border border-white/20 rounded-lg text-white"
                placeholder="Judul pengumuman"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Isi</label>
              <textarea
                value={isi}
                onChange={(e) => setIsi(e.target.value)}
                required
                rows={3}
                className="w-full px-3 py-2 bg-black border border-white/20 rounded-lg text-white"
                placeholder="Isi pengumuman..."
              />
            </div>
            <button
              type="submit"
              disabled={proses}
              className="flex items-center gap-2 px-6 py-3 bg-[#D4AF37] text-black font-bold rounded-xl disabled:opacity-50"
            >
              <Plus size={18} /> {proses ? 'Menyimpan...' : 'Tambah Pengumuman'}
            </button>
          </form>

          <div className="space-y-3">
            {list.map((p) => (
              <div key={p.id} className="glass rounded-2xl p-5">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-2">
                    <Megaphone size={18} className="text-[#D4AF37]" />
                    <h2 className="font-bold text-lg">{p.judul}</h2>
                  </div>
                  <button
                    onClick={() => hapus(p.id)}
                    className="text-red-400 hover:text-red-300"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
                <p className="text-gray-300 text-sm whitespace-pre-wrap">{p.isi}</p>
                <p className="text-xs text-gray-500 mt-3">
                  {new Date(p.created_at).toLocaleDateString('id-ID', {
                    day: 'numeric', month: 'long', year: 'numeric',
                  })}
                </p>
              </div>
            ))}
            {list.length === 0 && (
              <div className="glass rounded-2xl p-8 text-center text-gray-400">
                Belum ada pengumuman
              </div>
            )}
          </div>
        </div>
      </main>
    </>
  )
}