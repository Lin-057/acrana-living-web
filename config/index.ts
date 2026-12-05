import type { AppInfo } from '@/types/app'

export const APP_ID =
  process.env.NEXT_PUBLIC_APP_ID || ''

export const API_KEY =
  process.env.DIFY_API_KEY || ''

export const API_URL =
  process.env.DIFY_API_URL || ''

export const APP_INFO: AppInfo = {
  title: 'Acrana Living',
  description: '一张塔罗，无限生活灵感。',
  copyright: 'Acrana Living',
  privacy_policy: '',
  default_language: 'zh-Hans',
  disable_session_same_site: false,
}

export const isShowPrompt = false

export const promptTemplate =
  'I want you to act as a javascript console.'

export const API_PREFIX = '/api'

export const LOCALE_COOKIE_NAME = 'locale'

export const DEFAULT_VALUE_MAX_LEN = 48
