import { NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase/server'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  // if "next" is in param, use it as the redirect URL
  const next = searchParams.get('next') ?? '/profile'

  const siteOrigin = process.env.NEXT_PUBLIC_API_URL || origin

  if (code) {
    const supabase = createSupabaseServerClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    
    if (!error) {
      return NextResponse.redirect(`${siteOrigin}${next}`)
    }
    console.error("Auth callback error:", error.message)
  }

  // return the user to an error page or login with error
  return NextResponse.redirect(`${siteOrigin}/login?error=Verification_Link_Invalid`)
}
