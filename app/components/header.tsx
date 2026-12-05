
import type { FC } from 'react'
import React from 'react'
import {
  Bars3Icon,
  PencilSquareIcon,
} from '@heroicons/react/24/solid'

export interface IHeaderProps {
  title: string
  isMobile?: boolean
  onShowSideBar?: () => void
  onCreateNewChat?: () => void
}

const Header: FC<IHeaderProps> = ({
  title,
  isMobile,
  onShowSideBar,
  onCreateNewChat,
}) => {
  return (
    <div
      className="shrink-0 flex items-center justify-between h-12 px-3 bg-[#E8EFE2] border-b border-[#C4A46C]/30"
    >
      {isMobile
        ? (
          <button
            type="button"
            aria-label="Open sidebar"
            className="flex items-center justify-center h-8 w-8 cursor-pointer rounded-lg hover:bg-[#D3E0CA] transition-colors duration-200"
            onClick={() => onShowSideBar?.()}
          >
            <Bars3Icon className="h-5 w-5 text-[#52694D]" />
          </button>
        )
        : <div />}

      <div className="flex items-center space-x-2">
        <img
          src="/brand-logo.png"
          alt="Acrana Living"
          width={32}
          height={32}
          className="w-8 h-8 rounded-full object-cover border border-[#C9B478] shrink-0"
        />

        <div
          className="text-sm text-[#405B43] font-semibold"
          style={{
            fontFamily: 'Georgia, serif',
            letterSpacing: '0.04em',
          }}
        >
          {title}
        </div>

        <span
          className="text-[#C4A46C] text-sm"
          aria-hidden="true"
        >
          ✧
        </span>
      </div>

      {isMobile
        ? (
          <button
            type="button"
            aria-label="Create new chat"
            className="flex items-center justify-center h-8 w-8 cursor-pointer rounded-lg hover:bg-[#D3E0CA] transition-colors duration-200"
            onClick={() => onCreateNewChat?.()}
          >
            <PencilSquareIcon className="h-5 w-5 text-[#52694D]" />
          </button>
        )
        : <div />}
    </div>
  )
}

export default React.memo(Header)
