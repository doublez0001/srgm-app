export function sensorNIK(nik: string) {
  if (!nik || nik.length < 4) return '****'
  return nik.slice(0, 4) + '*'.repeat(nik.length - 4)
}