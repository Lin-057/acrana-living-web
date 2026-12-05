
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

  const { searchParams } = new URL(request.url)

  const conversationId =
    searchParams.get('conversation_id')

  if (!conversationId) {
    return NextResponse.json({
      data: [],
      error: '缺少会话 ID',
    }, {
      status: 400,
      headers,
    })
  }

  try {
    const { data }: any =
      await client.getConversationMessages(
        user,
        conversationId,
      )

    return NextResponse.json(data, {
      headers,
    })
  }
  catch {
    return NextResponse.json({
      data: [],
      error: '暂时无法获取历史消息',
    }, {
      headers,
    })
  }
}
