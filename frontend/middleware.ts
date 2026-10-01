import { NextResponse } from 'next/server'

import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  // We no longer redirect '/' to '/login' because '/' is the landing page
  return NextResponse.next();
}

export const config = {
  // Add other routes here if you need middleware protection
  // matcher: []
}
