
import type { Metadata } from 'next'
import { getLocaleOnServer } from '@/i18n/server'

import './styles/globals.css'
import './styles/markdown.scss'

export const metadata: Metadata = {
  title: 'Acrana Living',
  description: 'One card, endless possibilities.',
  applicationName: 'Acrana Living',
}

const LocaleLayout = async ({
  children,
}: {
  children: React.ReactNode
}) => {
  const locale = await getLocaleOnServer()

  return (
    <html
      lang={locale ?? 'en'}
      className="h-full"
    >
      <body
        className="h-full acrana-theme"
        style={{
          backgroundColor: '#E8EFE2',
          color: '#405B43',
          fontFamily:
            '"Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif',
        }}
      >
        <div className="overflow-x-auto">
          <div className="w-screen h-screen min-w-[300px]">
            {children}
          </div>
        </div>
      </body>
    </html>
  )
}

export default LocaleLayout
