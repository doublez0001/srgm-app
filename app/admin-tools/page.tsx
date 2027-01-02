<button
  onClick={async () => {
    if (!bulan) { setPesan('Pilih bulan dulu'); return }
    const tahun = bulan.slice(0, 4)
    if (!confirm(`Generate tagihan untuk SEMUA bulan tahun ${tahun}?`)) return
    setProses('generate-tahun')
    const supabase = createBrowserSupabase()
    const { data, error } = await supabase.rpc('generate_tagihan_setahun', { p_tahun: tahun })
    if (error) setPesan(`Error: ${error.message}`)
    else setPesan(`✓ Berhasil generate tagihan tahun ${tahun} (${data} tagihan baru)`)
    setProses('')
  }}
  disabled={proses === 'generate-tahun'}
  className="px-6 py-3 bg-[#0E4D22] text-white font-bold rounded-lg hover:bg-[#0a3a1a] transition disabled:opacity-50"
>
  {proses === 'generate-tahun' ? 'Memproses...' : 'Generate Setahun'}
</button>