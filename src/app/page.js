import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

// The app's start page: go straight to the Dashboard when signed in,
// otherwise to the login screen.
export default async function Home() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  redirect(user ? '/dashboard' : '/login')
}
