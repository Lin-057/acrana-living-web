
import React from 'react'
import type { FC } from 'react'
import { useTranslation } from 'react-i18next'
import {
  ChatBubbleOvalLeftEllipsisIcon,
  PencilSquareIcon,
} from '@heroicons/react/24/outline'
import {
  ChatBubbleOvalLeftEllipsisIcon as ChatBubbleOvalLeftEllipsisSolidIcon,
} from '@heroicons/react/24/solid'
import Button from '@/app/components/base/button'
import type { ConversationItem } from '@/types/app'

function classNames(...classes: any[]) {
  return classes.filter(Boolean).join(' ')
}

const MAX_CONVERSATION_LENTH = 20

export interface ISidebarProps {
  copyRight: string
  currentId: string
  onCurrentIdChange: (id: string) => void
  list: ConversationItem[]
}

const Sidebar: FC<ISidebarProps> = ({
  copyRight,
  currentId,
  onCurrentIdChange,
  list,
}) => {
  const { t } = useTranslation()

  return (
    <div
      className="shrink-0 flex flex-col overflow-y-auto bg-[#D3E0CA] pc:w-[244px] tablet:w-[192px] mobile:w-[240px] border-r border-[#CBD9C3] tablet:h-[calc(100vh_-_3rem)] mobile:h-screen"
    >
      {list.length < MAX_CONVERSATION_LENTH && (
        <div className="flex flex-shrink-0 p-4 !pb-0">
          <Button
            onClick={() => {
              onCurrentIdChange('-1')
            }}
            className="group block w-full flex-shrink-0 !justify-start !h-9 !bg-[#62845B] hover:!bg-[#52734C] !text-white !border-[#62845B] !rounded-xl items-center text-sm transition-colors duration-200"
          >
            <PencilSquareIcon className="mr-2 h-4 w-4" />
            {t('app.chat.newChat')}
          </Button>
        </div>
      )}

      <nav className="mt-4 flex-1 space-y-1 bg-transparent p-4 !pt-0">
        {list.map((item) => {
          const isCurrent = item.id === currentId

          const ItemIcon = isCurrent
            ? ChatBubbleOvalLeftEllipsisSolidIcon
            : ChatBubbleOvalLeftEllipsisIcon

          return (
            <div
              onClick={() => onCurrentIdChange(item.id)}
              key={item.id}
              className={classNames(
                isCurrent
                  ? 'bg-[#F8FAF4] text-[#405B43] shadow-sm'
                  : 'text-[#52694D] hover:bg-[#E8EFE2] hover:text-[#405B43]',
                'group flex items-center rounded-xl px-3 py-2.5 text-sm font-medium cursor-pointer transition-colors duration-200',
              )}
            >
              <ItemIcon
                className={classNames(
                  isCurrent
                    ? 'text-[#62845B]'
                    : 'text-[#77936D] group-hover:text-[#405B43]',
                  'mr-3 h-5 w-5 flex-shrink-0',
                )}
                aria-hidden="true"
              />

              {item.name}
            </div>
          )
        })}
      </nav>

      {/* Acrana Living brand footer */}
      <div className="flex flex-shrink-0 flex-col px-4 pb-5">

        <div
          className="acrana-gold-divider mb-4"
          aria-hidden="true"
        />

        <div className="text-center text-[#77936D] text-lg mb-2">
          ☾ ✧
        </div>

        <div
          className="text-center text-[#405B43] text-sm mb-2"
          style={{
            fontFamily: 'Georgia, serif',
            letterSpacing: '0.03em',
          }}
        >
          Acrana Living
        </div>

        <div className="text-center text-[#60765B] italic text-xs leading-relaxed mb-3">
          One card, endless possibilities.
        </div>

        <div className="text-center text-[#60765B] font-normal text-xs">
          © {copyRight} {(new Date()).getFullYear()}
        </div>

      </div>
    </div>
  )
}

export default React.memo(Sidebar)
