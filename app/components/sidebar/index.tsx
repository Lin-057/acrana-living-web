
import React, { useState, useRef } from 'react'
import type { FC } from 'react'
import { useTranslation } from 'react-i18next'
import {
  ChatBubbleOvalLeftEllipsisIcon,
  PencilSquareIcon,
  TrashIcon,
  PencilIcon,
  CheckIcon,
  XMarkIcon,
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
  onDeleteConversation?: (id: string) => Promise<void>
  onRenameConversation?: (
    id: string,
    name: string
  ) => Promise<void>
  isDeleting?: boolean
  list: ConversationItem[]
}

const Sidebar: FC<ISidebarProps> = ({
  copyRight,
  currentId,
  onCurrentIdChange,
  onDeleteConversation,
  onRenameConversation,
  isDeleting: externalBusy = false,
  list,
}) => {
  const { t } = useTranslation()

  const [deleteTarget, setDeleteTarget] =
    useState<ConversationItem | null>(null)

  const [isDeleting, setIsDeleting] =
    useState(false)

  const [deleteError, setDeleteError] =
    useState('')

  const [editingId, setEditingId] =
    useState<string | null>(null)

  const [editingName, setEditingName] =
    useState('')

  const [isRenaming, setIsRenaming] =
    useState(false)

  const [renameError, setRenameError] =
    useState('')

  const renameLock = useRef(false)

  const isBusy =
    externalBusy || isDeleting || isRenaming

  const startRename = (item: ConversationItem) => {
    if (isBusy || item.id === '-1') {
      return
    }

    setEditingId(item.id)
    setEditingName(item.name)
    setRenameError('')
  }

  const cancelRename = () => {
    if (renameLock.current) {
      return
    }

    setEditingId(null)
    setEditingName('')
    setRenameError('')
  }

  const handleRename = async () => {
    if (
      !editingId ||
      !onRenameConversation ||
      isBusy ||
      renameLock.current
    ) {
      return
    }

    const name = editingName.trim()

    if (!name) {
      setRenameError('对话名称不能为空。')
      return
    }

    if (name.length > 50) {
      setRenameError('对话名称不能超过50个字符。')
      return
    }

    const original = list.find(
      item => item.id === editingId,
    )

    if (original?.name === name) {
      cancelRename()
      return
    }

    renameLock.current = true
    setIsRenaming(true)
    setRenameError('')

    try {
      await onRenameConversation(editingId, name)

      setEditingId(null)
      setEditingName('')
    }
    catch {
      setRenameError('重命名失败，请稍后重试。')
    }
    finally {
      renameLock.current = false
      setIsRenaming(false)
    }
  }

  const handleDelete = async () => {
    if (
      !deleteTarget ||
      !onDeleteConversation ||
      isBusy
    ) {
      return
    }

    setIsDeleting(true)
    setDeleteError('')

    try {
      await onDeleteConversation(deleteTarget.id)
      setDeleteTarget(null)
    }
    catch {
      setDeleteError('删除失败，请稍后重试。')
    }
    finally {
      setIsDeleting(false)
    }
  }

  return (
    <div
      className="shrink-0 flex flex-col overflow-y-auto bg-[#D3E0CA] pc:w-[244px] tablet:w-[192px] mobile:w-[240px] border-r border-[#CBD9C3] tablet:h-[calc(100vh_-_3rem)] mobile:h-screen"
    >
      {list.length < MAX_CONVERSATION_LENTH && (
        <div className="flex flex-shrink-0 p-4 !pb-0">
          <Button
            onClick={() => {
              if (isBusy) {
                return
              }

              cancelRename()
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
          const isEditing = editingId === item.id

          const ItemIcon = isCurrent
            ? ChatBubbleOvalLeftEllipsisSolidIcon
            : ChatBubbleOvalLeftEllipsisIcon

          return (
            <div
              key={item.id}
              className={classNames(
                isCurrent || isEditing
                  ? 'bg-[#F8FAF4] text-[#405B43] shadow-sm'
                  : 'text-[#52694D] hover:bg-[#E8EFE2] hover:text-[#405B43]',
                'group rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-200',
              )}
            >
              {isEditing ? (
                <div>
                  <div className="flex items-center gap-1">

                    <input
                      autoFocus
                      type="text"
                      aria-label="对话名称"
                      value={editingName}
                      maxLength={50}
                      disabled={isRenaming}
                      onFocus={(event) =>
                        event.target.select()
                      }
                      onChange={(event) => {
                        setEditingName(event.target.value)
                        setRenameError('')
                      }}
                      onKeyDown={(event) => {
                        if (
                          event.nativeEvent.isComposing
                        ) {
                          return
                        }

                        if (event.key === 'Enter') {
                          event.preventDefault()
                          void handleRename()
                        }

                        if (event.key === 'Escape') {
                          event.preventDefault()
                          cancelRename()
                        }
                      }}
                      className="w-0 flex-1 min-w-0 rounded-lg border border-[#CBD9C3] bg-white px-2 py-1.5 text-sm text-[#405B43] outline-none focus:border-[#62845B]"
                    />

                    <button
                      type="button"
                      title="保存名称"
                      aria-label="保存名称"
                      disabled={
                        isBusy || !editingName.trim()
                      }
                      onClick={handleRename}
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[#62845B] hover:bg-[#D3E0CA] disabled:opacity-40"
                    >
                      <CheckIcon className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      title="取消修改"
                      aria-label="取消修改"
                      disabled={isRenaming}
                      onClick={cancelRename}
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[#77936D] hover:bg-[#E8EFE2] disabled:opacity-40"
                    >
                      <XMarkIcon className="h-4 w-4" />
                    </button>

                  </div>

                  {isRenaming && (
                    <p className="mt-2 text-xs text-[#77936D]">
                      正在保存…
                    </p>
                  )}

                  {renameError && (
                    <p
                      role="alert"
                      className="mt-2 text-xs text-[#A65349]"
                    >
                      {renameError}
                    </p>
                  )}
                </div>
              ) : (
                <div className="flex items-center">

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => {
                      cancelRename()
                      onCurrentIdChange(item.id)
                    }}
                    className="flex flex-1 min-w-0 items-center text-left cursor-pointer"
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

                    <span
                      className="flex-1 min-w-0 truncate"
                      title={item.name}
                    >
                      {item.name}
                    </span>
                  </button>

                  {onRenameConversation &&
                    item.id !== '-1' && (
                    <button
                      type="button"
                      disabled={isBusy}
                      aria-label={`重命名对话 ${item.name}`}
                      title="重命名对话"
                      className={classNames(
                        'ml-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg',
                        'text-[#77936D] hover:bg-[#D3E0CA] hover:text-[#405B43]',
                        'transition-all duration-200 disabled:cursor-not-allowed',
                        isCurrent
                          ? 'opacity-100'
                          : 'mobile:opacity-100 tablet:opacity-0 group-hover:opacity-100 focus:opacity-100',
                      )}
                      onClick={(event) => {
                        event.stopPropagation()
                        startRename(item)
                      }}
                    >
                      <PencilIcon className="h-4 w-4" />
                    </button>
                  )}

                  {onDeleteConversation &&
                    item.id !== '-1' && (
                    <button
                      type="button"
                      disabled={isBusy}
                      aria-label={`删除对话 ${item.name}`}
                      title="删除对话"
                      className={classNames(
                        'ml-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg',
                        'text-[#77936D] hover:bg-[#F3DEDA] hover:text-[#A65349]',
                        'transition-all duration-200 disabled:cursor-not-allowed',
                        isCurrent
                          ? 'opacity-100'
                          : 'mobile:opacity-100 tablet:opacity-0 group-hover:opacity-100 focus:opacity-100',
                      )}
                      onClick={(event) => {
                        event.stopPropagation()
                        cancelRename()
                        setDeleteError('')
                        setDeleteTarget(item)
                      }}
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  )}

                </div>
              )}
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

      {/* Delete conversation confirmation */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/30 p-4"
          onClick={() => {
            if (!isDeleting) {
              setDeleteTarget(null)
              setDeleteError('')
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-dialog-title"
            className="w-full max-w-sm rounded-2xl border border-[#CBD9C3] bg-[#F8FAF4] p-6 shadow-xl"
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            <div className="mb-3 flex justify-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F3DEDA]">
                <TrashIcon className="h-6 w-6 text-[#A65349]" />
              </div>
            </div>

            <h3
              id="delete-dialog-title"
              className="mb-3 text-center text-lg font-semibold text-[#405B43]"
            >
              删除对话
            </h3>

            <p className="mb-2 text-center text-sm text-[#60765B]">
              确定删除「{deleteTarget.name}」吗？
            </p>

            <p className="mb-5 text-center text-xs leading-relaxed text-[#77936D]">
              删除后将无法恢复该对话，
              但不会影响已保存的今日塔罗记录。
            </p>

            {deleteError && (
              <p
                role="alert"
                className="mb-4 text-center text-sm text-[#A65349]"
              >
                {deleteError}
              </p>
            )}

            <div className="flex gap-3">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => {
                  setDeleteTarget(null)
                  setDeleteError('')
                }}
                className="flex-1 rounded-xl border border-[#CBD9C3] bg-[#E8EFE2] px-4 py-2.5 text-sm font-medium text-[#405B43] hover:bg-[#D3E0CA] disabled:opacity-50"
              >
                取消
              </button>

              <button
                type="button"
                disabled={isBusy}
                onClick={handleDelete}
                className="flex-1 rounded-xl bg-[#A65349] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#91453C] disabled:opacity-50"
              >
                {isDeleting ? '正在删除…' : '确认删除'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default React.memo(Sidebar)
