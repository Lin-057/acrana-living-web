
import 'server-only'

import type { NextRequest } from 'next/server'
import { ChatClient } from 'dify-client'
import { v4, validate } from 'uuid'
import {
  API_KEY,
  API_URL,
  APP_ID,
  APP_INFO,
} from '@/config'

const userPrefix = `user_${APP_ID}:`

const SESSION_MAX_AGE = 60 * 60 * 24 * 365

export const getInfo = (request: NextRequest) => {
  const existingSessionId =
    request.cookies.get('session_id')?.value

  const sessionId =
    existingSessionId && validate(existingSessionId)
      ? existingSessionId
      : v4()

  const user = userPrefix + sessionId

  return {
    sessionId,
    user,
  }
}

export const setSession = (sessionId: string) => {
  const attributes = [
    `session_id=${sessionId}`,
    'Path=/',
    `Max-Age=${SESSION_MAX_AGE}`,
    'HttpOnly',
  ]

  if (APP_INFO.disable_session_same_site) {
    attributes.push('SameSite=None')
    attributes.push('Secure')
  }
  else {
    attributes.push('SameSite=Lax')

    if (process.env.NODE_ENV === 'production') {
      attributes.push('Secure')
    }
  }

  return {
    'Set-Cookie': attributes.join('; '),
  }
}

export const client = new ChatClient(
  API_KEY,
  API_URL || undefined,
)
