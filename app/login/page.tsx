import Link from 'next/link'
import { signInAction } from './actions'

export const instant = false

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  // ... sisanya sama