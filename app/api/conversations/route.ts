import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'
import {
  client,
  getInfo,
  setSession,
} from '@/app/api/utils/common'
import { API_KEY, API_URL } from '@/config'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const { sessionId, user } = getInfo(request)

  const headers = {
    ...setSession(sessionId),
    'Cache-Control': 'no-store',
  }

  try {
    const { data }: any =
      await client.getConversations(user)

    return NextResponse.json(data, {
      headers,
    })
  }
  catch {
    return NextResponse.json({
      data: [],
      error: '暂时无法获取历史会话',
    }, {
      headers,
    })
  }
}

// Delete conversation
export async function DELETE(request: NextRequest) {
  const { sessionId, user } = getInfo(request)

  const headers = {
    ...setSession(sessionId),
    'Cache-Control': 'no-store',
  }

  const conversationId =
    request.nextUrl.searchParams.get('conversation_id')

  if (!conversationId || conversationId === '-1') {
    return NextResponse.json({
      error: '无效的对话ID',
    }, {
      status: 400,
      headers,
    })
  }

  if (!API_KEY || !API_URL) {
    return NextResponse.json({
      error: '服务端配置不完整',
    }, {
      status: 500,
      headers,
    })
  }

  try {
    const baseUrl = API_URL.replace(/\/+$/, '')

    const response = await fetch(
      `${baseUrl}/conversations/${encodeURIComponent(conversationId)}`,
      {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user,
        }),
        cache: 'no-store',
      },
    )

    if (!response.ok) {
      return NextResponse.json({
        error: '删除对话失败，请稍后重试。',
      }, {
        status: response.status,
        headers,
      })
    }

    return NextResponse.json({
      result: 'success',
    }, {
      status: 200,
      headers,
    })
  }
  catch {
    return NextResponse.json({
      error: '暂时无法删除对话，请稍后重试。',
    }, {
      status: 500,
      headers,
    })
  }
}
