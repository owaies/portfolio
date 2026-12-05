import { hasSupabaseConfig, supabaseUrl, supabasePublicKey } from '@/lib/supabase/config'
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function proxy(request: NextRequest) {
  if (!hasSupabaseConfig) {
    if (/^\/(admin|auth|api)(\/|$)/.test(request.nextUrl.pathname)) {
      return new NextResponse('Portfolio services are unavailable in this environment.', { status: 503 })
    }
    return NextResponse.next()
  }

  let response = NextResponse.next({ request })
  const supabase = createServerClient(
    supabaseUrl!,
    supabasePublicKey!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          response = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options))
          Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value))
        },
      },
    }
  )

  const { data } = await supabase.auth.getClaims()

  const pathname = request.nextUrl.pathname
  const isProtectedAdminRoute = pathname.startsWith('/admin') && pathname !== '/admin/login'

  if (isProtectedAdminRoute) {
    const authorized = data?.claims && (await supabase.rpc('is_admin')).data === true

    if (!authorized) {
      return NextResponse.redirect(new URL('/admin/login', request.url))
    }
  }

  return response
}

export const config = { matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'] }
