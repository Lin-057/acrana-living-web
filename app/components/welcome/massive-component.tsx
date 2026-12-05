
'use client'

import type { FC } from 'react'
import React from 'react'
import cn from 'classnames'
import { useTranslation } from 'react-i18next'
import { PencilIcon } from '@heroicons/react/24/solid'
import s from './style.module.css'
import type { AppInfo } from '@/types/app'
import Button from '@/app/components/base/button'

export const AppInfoComp: FC<{ siteInfo: AppInfo }> = ({
  siteInfo,
}) => {
  const { t } = useTranslation()

  return (
    <div className="py-5 text-center">

      <div
        className="mb-3 text-4xl text-[#C4A46C]"
        aria-hidden="true"
      >
        ☾ ✧
      </div>

      <div className="mb-2 text-xs tracking-widest text-[#77936D]">
        {t('app.common.welcome')}
      </div>

      <div
        className="acrana-brand-title text-3xl font-medium text-[#405B43]"
        style={{
          fontFamily: 'Georgia, serif',
          letterSpacing: '0.04em',
        }}
      >
        {siteInfo.title || 'Acrana Living'}
      </div>

      <div className="mt-3 text-sm italic text-[#60765B]">
        One card, endless possibilities.
      </div>

      <div className="acrana-gold-divider mx-auto my-5 w-24" />

      <p className="text-sm leading-relaxed text-[#60765B] whitespace-pre-wrap">
        {siteInfo.description}
      </p>

    </div>
  )
}

export const PromptTemplate: FC<{ html: string }> = ({
  html,
}) => {
  return (
    <div
      className="box-border text-sm leading-relaxed text-[#405B43]"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}

export const StarIcon = () => (
  <svg
    width="12"
    height="12"
    viewBox="0 0 12 12"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <path
      d="M6 0.5L7.5 4.5L11.5 6L7.5 7.5L6 11.5L4.5 7.5L0.5 6L4.5 4.5Z"
      fill="#C4A46C"
    />
  </svg>
)

export const ChatBtn: FC<{
  onClick: () => void
  className?: string
}> = ({
  className,
  onClick,
}) => {
  const { t } = useTranslation()

  return (
    <Button
      type="primary"
      className={cn(
        className,
        `space-x-2 flex items-center justify-center
        !bg-[#526F4C]
        hover:!bg-[#405B43]
        !border-[#526F4C]
        !text-white
        !rounded-xl
        transition-colors duration-200
        ${s.customBtn}`,
      )}
      onClick={onClick}
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2Z"
          fill="#F6E2AD"
        />
      </svg>

      <span>{t('app.chat.startChat')}</span>
    </Button>
  )
}

export const EditBtn = ({
  className,
  onClick,
}: {
  className?: string
  onClick: () => void
}) => {
  const { t } = useTranslation()

  return (
    <button
      type="button"
      className={cn(
        'px-2 py-1 flex space-x-1 items-center rounded-md cursor-pointer text-[#52694D] hover:bg-[#DCE9D5] transition-colors duration-200',
        className,
      )}
      onClick={onClick}
    >
      <PencilIcon className="w-3 h-3" />
      <span>{t('common.operation.edit')}</span>
    </button>
  )
}

export const FootLogo = () => (
  <div className={s.logo} />
)
