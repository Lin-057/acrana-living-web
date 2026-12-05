
import type { NextRequest } from 'next/server'
import {
  client,
  getInfo,
  setSession,
} from '@/app/api/utils/common'

export async function POST(request: NextRequest) {
  const body = await request.json()

  const {
    inputs,
    query,
    files,
    conversation_id: conversationId,
    response_mode: responseMode,
  } = body

  const { user, sessionId } = getInfo(request)

  const res = await client.createChatMessage(
    inputs,
    query,
    user,
    responseMode,
    conversationId,
    files,
  )

  const headers = new Headers(
    setSession(sessionId),
  )

  headers.set('Cache-Control', 'no-store')

  if (responseMode === 'streaming') {
    headers.set(
      'Content-Type',
      'text/event-stream; charset=utf-8',
    )
  }

  return new Response(res.data as any, {
    headers,
  })
}
