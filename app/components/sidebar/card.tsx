
import React from 'react'
import { useTranslation } from 'react-i18next'
import s from './card.module.css'

interface PropType {
  children: React.ReactNode
  text?: string
}

function Card({ children, text }: PropType) {
  const { t } = useTranslation()

  return (
    <div
      className={`${s.card} box-border w-full flex flex-col items-start px-4 py-3 rounded-xl border-solid border border-[#CBD9C3] bg-[#F8FAF4] cursor-pointer hover:border-[#77936D] transition-colors duration-200`}
    >
      <div className="text-[#60765B] font-medium text-xs mb-2">
        {text ?? t('app.chat.powerBy')}
      </div>
      {children}
    </div>
  )
}

export default Card
