
import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'
import {
  client,
  getInfo,
  setSession,
} from '@/app/api/utils/common'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const { sessionId, user } = getInfo(request)

  const headers = {
    ...setSession(sessionId),
    'Cache-Control': 'no-store',
  }

  try {
    const { data } =
      await client.getApplicationParameters(user)

    return NextResponse.json(data as object, {
      headers,
    })
  }
  catch {
    return NextResponse.json([], {
      headers,
    })
  }
}
