import { supabaseUrl, supabasePublicKey } from '@/lib/supabase/config'
import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(
    supabaseUrl!,
    supabasePublicKey!
  )
}
