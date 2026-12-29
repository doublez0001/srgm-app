import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()

  const { data, error } = await supabase
    .from('anggota')
    .insert({
      nama_lengkap: body.nama_lengkap,
      nik: body.nik,
      no_hp: body.no_hp,
      email: body.email,
      alamat: body.alamat,
      kecamatan: body.kecamatan,
      jenis_ojol: body.jenis_ojol,
      plat_nomor: body.plat_nomor,
      merk_motor: body.merk_motor,
      no_sim: body.no_sim,
    })
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 })
  }

  return NextResponse.json({ data })
}