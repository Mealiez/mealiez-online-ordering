import { type NextRequest, NextResponse } from 'next/server'
import { updateSession } from '@/lib/supabase/middleware'

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // NFR-SEC-8: Exclude API routes from session middleware.
  // API endpoints handle their own authentication via Authorization Bearer token header.
  if (pathname.startsWith('/api/v1/')) {
    return NextResponse.next()
  }

  // Always run updateSession on other web routes to keep Supabase session fresh.
  const response = await updateSession(request)

  // Forward pathname for layout logic
  response.headers.set('x-pathname', pathname)

  return response
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for:
     * - /api/v1/*
     * - /m/*
     * - /api/onboarding/*
     * - _next/static, _next/image, favicon.ico, and static assets
     */
    '/((?!api/v1|m|api/onboarding|_next/static|_next/image|favicon\\.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
