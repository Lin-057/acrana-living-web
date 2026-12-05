
'use client'

import type { FC } from 'react'
import React, { useEffect, useRef } from 'react'
import cn from 'classnames'
import { useTranslation } from 'react-i18next'
import Textarea from 'rc-textarea'
import s from './style.module.css'
import Answer from './answer'
import Question from './question'
import TarotCards from './tarot-cards'
import type { FeedbackFunc } from './type'
import type {
  ChatItem,
  VisionFile,
  VisionSettings,
} from '@/types/app'
import { TransferMethod } from '@/types/app'
import Tooltip from '@/app/components/base/tooltip'
import Toast from '@/app/components/base/toast'
import ChatImageUploader from '@/app/components/base/image-uploader/chat-image-uploader'
import ImageList from '@/app/components/base/image-uploader/image-list'
import { useImageFiles } from '@/app/components/base/image-uploader/hooks'
import FileUploaderInAttachmentWrapper from '@/app/components/base/file-uploader-in-attachment'
import type {
  FileEntity,
  FileUpload,
} from '@/app/components/base/file-uploader-in-attachment/types'
import { getProcessedFiles } from '@/app/components/base/file-uploader-in-attachment/utils'

interface TarotResult {
  name: string
  orientation?: string
  theme?: string
  meaning?: string
  reflection?: string
}

interface TarotSelectionState {
  messageId: string
  choice: string
}

// Identify the deterministic Dify selection message
const isTarotSelection = (content: string) => {
  if (!content) return false

  return (
    /^###\s+请选择你的今日塔罗\s*$/m.test(content) &&
    content.includes('1') &&
    content.includes('2') &&
    content.includes('3')
  )
}

// Extract a completed tarot result
const parseTarotResult = (
  content: string,
): TarotResult | null => {
  if (!content) return null

  const cleanContent =
    content.replace(/\*\*/g, '')

  const nameMatch = cleanContent.match(
    /^###\s+今日塔罗[：:]\s*([^（(\n]+)[（(](正位|逆位)[）)]\s*$/m,
  )

  if (!nameMatch) return null

  // Require the complete result disclaimer
  if (
    !cleanContent.includes(
      '塔罗仅供生活灵感与自我反思',
    )
  ) {
    return null
  }

  const themeMatch = cleanContent.match(
    /^今日主题[：:]\s*([^\n]+)/m,
  )

  const meaningMatch = cleanContent.match(
    /^牌义解读[：:]\s*([^\n]+)/m,
  )

  const reflectionMatch = cleanContent.match(
    /^今日反思[：:]\s*([^\n]+)/m,
  )

  if (!themeMatch || !reflectionMatch) {
    return null
  }

  return {
    name: nameMatch[1].trim(),
    orientation: nameMatch[2],
    theme:
      themeMatch[1].trim(),
    meaning:
      meaningMatch?.[1]?.trim() || '',
    reflection:
      reflectionMatch[1].trim(),
  }
}

// Remove the text menu when real buttons are displayed
const removeLifestyleMenu = (
  content: string,
) => {
  return content
    .replace(
      /\n\s*---\s*\n\s*###\s+将今日塔罗融入你的生活[\s\S]*$/,
      '',
    )
    .trim()
}

export interface IChatProps {
  chatList: ChatItem[]
  feedbackDisabled?: boolean
  isHideSendInput?: boolean
  onFeedback?: FeedbackFunc
  checkCanSend?: () => boolean
  onSend?: (
    message: string,
    files: VisionFile[],
  ) => void
  useCurrentUserAvatar?: boolean
  isResponding?: boolean
  controlClearQuery?: number
  visionConfig?: VisionSettings
  fileConfig?: FileUpload
}

const Chat: FC<IChatProps> = ({
  chatList,
  feedbackDisabled = false,
  isHideSendInput = false,
  onFeedback,
  checkCanSend,
  onSend = () => { },
  useCurrentUserAvatar,
  isResponding,
  controlClearQuery,
  visionConfig,
  fileConfig,
}) => {
  const { t } = useTranslation()
  const { notify } = Toast

  const isUseInputMethod = useRef(false)

  const [query, setQuery] =
    React.useState('')

  const queryRef = useRef('')

  const [
    tarotSelection,
    setTarotSelection,
  ] = React.useState<TarotSelectionState | null>(
    null,
  )

  const tarotSendLock = useRef(false)
  const tarotResponseStarted = useRef(false)

  const unlockTimer = useRef<
    ReturnType<typeof setTimeout> | null
  >(null)

  const clearUnlockTimer = () => {
    if (unlockTimer.current !== null) {
      clearTimeout(unlockTimer.current)
      unlockTimer.current = null
    }
  }

  const logError = (message: string) => {
    notify({
      type: 'error',
      message,
      duration: 3000,
    })
  }

  const handleContentChange = (e: any) => {
    const value = e.target.value
    setQuery(value)
    queryRef.current = value
  }

  const valid = () => {
    const query = queryRef.current

    if (!query || query.trim() === '') {
      logError(
        t('app.errorMessage.valueOfVarRequired'),
      )
      return false
    }

    return true
  }

  useEffect(() => {
    if (controlClearQuery) {
      setQuery('')
      queryRef.current = ''
    }
  }, [controlClearQuery])

  const {
    files,
    onUpload,
    onRemove,
    onReUpload,
    onImageLinkLoadError,
    onImageLinkLoadSuccess,
    onClear,
  } = useImageFiles()

  const [
    attachmentFiles,
    setAttachmentFiles,
  ] = React.useState<FileEntity[]>([])

  // Clear selection state when changing conversations
  useEffect(() => {
    if (
      tarotSelection &&
      !chatList.some(
        item =>
          item.id === tarotSelection.messageId,
      )
    ) {
      setTarotSelection(null)
      tarotSendLock.current = false
      tarotResponseStarted.current = false
      clearUnlockTimer()
    }
  }, [chatList, tarotSelection])

  // Track the response lifecycle
  useEffect(() => {
    if (isResponding) {
      if (tarotSendLock.current) {
        tarotResponseStarted.current = true
      }

      clearUnlockTimer()
      return
    }

    if (tarotResponseStarted.current) {
      tarotSendLock.current = false
      tarotResponseStarted.current = false
      clearUnlockTimer()
    }
  }, [isResponding])

  // Clean up timers when the component is removed
  useEffect(() => {
    return () => {
      clearUnlockTimer()
    }
  }, [])

  // Original message sending logic
  const handleSend = () => {
    if (
      isResponding ||
      tarotSendLock.current ||
      !valid() ||
      (checkCanSend && !checkCanSend())
    ) {
      return
    }

    const hasPendingImageUploads =
      files.some(
        file =>
          file.progress !== -1 &&
          file.progress < 100,
      )

    const hasPendingAttachmentUploads =
      attachmentFiles.some(
        file =>
          file.progress !== -1 &&
          file.progress < 100,
      )

    if (
      hasPendingImageUploads ||
      hasPendingAttachmentUploads
    ) {
      logError(
        t('app.errorMessage.waitForFileUpload'),
      )
      return
    }

    const imageFiles: VisionFile[] = files
      .filter(file => file.progress !== -1)
      .map(fileItem => ({
        type: 'image',
        transfer_method: fileItem.type,
        url: fileItem.url,
        upload_file_id: fileItem.fileId,
      }))

    const docAndOtherFiles: VisionFile[] =
      getProcessedFiles(attachmentFiles)

    const combinedFiles: VisionFile[] = [
      ...imageFiles,
      ...docAndOtherFiles,
    ]

    onSend(
      queryRef.current,
      combinedFiles,
    )

    if (
      !files.find(
        item =>
          item.type === TransferMethod.local_file &&
          !item.fileId,
      )
    ) {
      if (files.length) {
        onClear()
      }

      if (!isResponding) {
        setQuery('')
        queryRef.current = ''
      }
    }

    if (
      !attachmentFiles.find(
        item =>
          item.transferMethod ===
            TransferMethod.local_file &&
          !item.uploadedId,
      )
    ) {
      setAttachmentFiles([])
    }
  }

  const handleKeyUp = (e: any) => {
    if (e.code === 'Enter') {
      e.preventDefault()

      if (
        !e.shiftKey &&
        !isUseInputMethod.current
      ) {
        handleSend()
      }
    }
  }

  const handleKeyDown = (e: any) => {
    isUseInputMethod.current =
      e.nativeEvent.isComposing

    if (
      e.code === 'Enter' &&
      !e.shiftKey
    ) {
      const result =
        query.replace(/\n$/, '')

      setQuery(result)
      queryRef.current = result

      e.preventDefault()
    }
  }

  const suggestionClick = (
    suggestion: string,
  ) => {
    if (
      isResponding ||
      tarotSendLock.current
    ) {
      return
    }

    setQuery(suggestion)
    queryRef.current = suggestion

    handleSend()
  }

  // Send a tarot command without attaching files
  const sendTarotCommand = (
    command: string,
  ): boolean => {
    if (
      isResponding ||
      isHideSendInput ||
      tarotSendLock.current
    ) {
      return false
    }

    if (
      checkCanSend &&
      !checkCanSend()
    ) {
      return false
    }

    tarotSendLock.current = true
    tarotResponseStarted.current = false

    clearUnlockTimer()

    try {
      onSend(command, [])

      // Recover if the parent never enters responding state
      unlockTimer.current = setTimeout(() => {
        if (!tarotResponseStarted.current) {
          tarotSendLock.current = false
          setTarotSelection(null)

          logError(
            '暂未确认请求状态，请查询今日塔罗。',
          )
        }
      }, 10000)

      return true
    }
    catch {
      tarotSendLock.current = false
      tarotResponseStarted.current = false

      clearUnlockTimer()

      logError(
        '消息发送失败，请稍后重试。',
      )

      return false
    }
  }

  const handleTarotSelect = (
    messageId: string,
    choice: string,
  ): boolean => {
    const accepted =
      sendTarotCommand(choice)

    if (!accepted) {
      return false
    }

    setTarotSelection({
      messageId,
      choice,
    })

    return true
  }

  const handleTarotAction = (
    action: string,
  ): boolean => {
    return sendTarotCommand(action)
  }

  return (
    <div
      className={cn(
        !feedbackDisabled && 'px-3.5',
        'h-full',
      )}
    >

      {/* Chat List */}
      <div className="h-full space-y-[30px]">

        {chatList.map((item, index) => {
          const isLast =
            index === chatList.length - 1

          if (item.isAnswer) {

            // Interactive tarot selection message
            if (
              isTarotSelection(item.content) &&
              !(isLast && isResponding)
            ) {
              const nextQuestion =
                chatList[index + 1]

              const nextAnswer =
                chatList[index + 2]

              const hasChoice = Boolean(
                nextQuestion &&
                !nextQuestion.isAnswer &&
                ['1', '2', '3'].includes(
                  nextQuestion.content.trim(),
                ),
              )

              const isCurrentSelection =
                tarotSelection?.messageId ===
                item.id

              const hasFinishedAnswer = Boolean(
                nextAnswer &&
                nextAnswer.isAnswer &&
                !(
                  isResponding &&
                  index + 2 ===
                    chatList.length - 1
                ),
              )

              const tarotResult =
                hasChoice &&
                hasFinishedAnswer &&
                nextAnswer
                  ? parseTarotResult(
                      nextAnswer.content,
                    )
                  : null

              const waitingForResult = Boolean(
                (isCurrentSelection || hasChoice) &&
                isResponding &&
                !tarotResult &&
                index + 2 >=
                  chatList.length - 1,
              )

              const selectionFailed = Boolean(
                hasChoice &&
                hasFinishedAnswer &&
                !tarotResult &&
                !isResponding,
              )

              const isLatestResult =
                Boolean(tarotResult) &&
                index + 2 ===
                  chatList.length - 1

              const isLatestFailure =
                selectionFailed &&
                index + 2 ===
                  chatList.length - 1

              const allowAction =
                isLatestResult ||
                isLatestFailure ||
                isLast

              const selectedChoice =
                hasChoice
                  ? nextQuestion?.content.trim()
                  : isCurrentSelection
                    ? tarotSelection?.choice
                    : undefined

              return (
                <div key={item.id}>

                  <TarotCards
                    key={
                      `${item.id}-${isCurrentSelection || hasChoice ? 'selected' : 'idle'}`
                    }
                    onSelect={choice =>
                      handleTarotSelect(
                        item.id,
                        choice,
                      )
                    }
                    onAction={
                      allowAction
                        ? handleTarotAction
                        : undefined
                    }
                    selectedChoice={
                      selectedChoice
                    }
                    result={tarotResult}
                    isResponding={
                      waitingForResult
                    }
                    selectionFailed={
                      selectionFailed
                    }
                    disabled={
                      isHideSendInput ||
                      Boolean(isResponding) ||
                      !isLast ||
                      Boolean(tarotResult)
                    }
                    actionDisabled={
                      isHideSendInput ||
                      Boolean(isResponding) ||
                      !allowAction
                    }
                  />

                  {selectionFailed && (
                    <div className="mt-3 text-center text-sm text-gray-600">
                      暂未确认抽牌结果，请查看下方回复，
                      或输入「查询今日塔罗」。
                    </div>
                  )}

                </div>
              )
            }

            // Check whether the result is already
            // rendered inside the tarot component
            const previousQuestion =
              chatList[index - 1]

            const previousAnswer =
              chatList[index - 2]

            const confirmedResult =
              !(isLast && isResponding)
                ? parseTarotResult(
                    item.content,
                  )
                : null

            const isRenderedInTarotCards =
              Boolean(
                confirmedResult &&
                previousQuestion &&
                !previousQuestion.isAnswer &&
                ['1', '2', '3'].includes(
                  previousQuestion.content.trim(),
                ) &&
                previousAnswer &&
                previousAnswer.isAnswer &&
                isTarotSelection(
                  previousAnswer.content,
                ),
              )

            if (isRenderedInTarotCards) {
              return null
            }

            // Display lifestyle buttons for queried cards
            const showLifestyleActions =
              Boolean(confirmedResult) &&
              isLast &&
              !isHideSendInput

            const displayItem =
              showLifestyleActions
                ? {
                    ...item,
                    content:
                      removeLifestyleMenu(
                        item.content,
                      ),
                  }
                : item

            return (
              <div key={item.id}>

                <Answer
                  item={displayItem}
                  feedbackDisabled={
                    feedbackDisabled
                  }
                  onFeedback={onFeedback}
                  isResponding={
                    isResponding && isLast
                  }
                  suggestionClick={
                    suggestionClick
                  }
                />

                {showLifestyleActions && (
                  <div className="grid grid-cols-2 gap-3 mt-4">

                    <button
                      type="button"
                      disabled={
                        Boolean(isResponding) ||
                        isHideSendInput
                      }
                      onClick={() =>
                        handleTarotAction('今日穿搭')
                      }
                      className="rounded-xl border border-[#C5D5BB] bg-[#DCE9D5] px-3 py-4 text-[#405B43] transition-colors hover:bg-[#C9DCBF] disabled:opacity-50"
                    >
                      <div className="text-xl">
                        👗
                      </div>

                      <div className="mt-1 font-medium">
                        今日穿搭
                      </div>

                      <div className="mt-1 text-xs">
                        Daily Outfit
                      </div>
                    </button>

                    <button
                      type="button"
                      disabled={
                        Boolean(isResponding) ||
                        isHideSendInput
                      }
                      onClick={() =>
                        handleTarotAction('今日活动')
                      }
                      className="rounded-xl border border-[#C5D5BB] bg-[#DCE9D5] px-3 py-4 text-[#405B43] transition-colors hover:bg-[#C9DCBF] disabled:opacity-50"
                    >
                      <div className="text-xl">
                        🌿
                      </div>

                      <div className="mt-1 font-medium">
                        今日活动
                      </div>

                      <div className="mt-1 text-xs">
                        Daily Activity
                      </div>
                    </button>

                  </div>
                )}

              </div>
            )
          }

          // Hide numeric selections represented by cards
          const previousItem =
            chatList[index - 1]

          if (
            previousItem &&
            previousItem.isAnswer &&
            isTarotSelection(
              previousItem.content,
            ) &&
            ['1', '2', '3'].includes(
              item.content.trim(),
            )
          ) {
            return null
          }

          return (
            <Question
              key={item.id}
              id={item.id}
              content={item.content}
              useCurrentUserAvatar={
                useCurrentUserAvatar
              }
              imgSrcs={
                item.message_files &&
                item.message_files.length > 0
                  ? item.message_files.map(
                      item => item.url,
                    )
                  : []
              }
            />
          )
        })}

      </div>

      {/* Original message input */}
      {!isHideSendInput && (
        <div className="fixed z-10 bottom-0 left-1/2 transform -translate-x-1/2 pc:ml-[122px] tablet:ml-[96px] mobile:ml-0 pc:w-[794px] tablet:w-[794px] max-w-full mobile:w-full px-3.5">

          <div className="p-[5.5px] max-h-[150px] bg-white border-[1.5px] border-gray-200 rounded-xl overflow-y-auto">

            {visionConfig?.enabled && (
              <>
                <div className="absolute bottom-2 left-2 flex items-center">

                  <ChatImageUploader
                    settings={visionConfig}
                    onUpload={onUpload}
                    disabled={
                      files.length >=
                      visionConfig.number_limits
                    }
                  />

                  <div className="mx-1 w-[1px] h-4 bg-black/5" />

                </div>

                <div className="pl-[52px]">

                  <ImageList
                    list={files}
                    onRemove={onRemove}
                    onReUpload={onReUpload}
                    onImageLinkLoadSuccess={
                      onImageLinkLoadSuccess
                    }
                    onImageLinkLoadError={
                      onImageLinkLoadError
                    }
                  />

                </div>
              </>
            )}

            {fileConfig?.enabled && (
              <div
                className={`${visionConfig?.enabled ? 'pl-[52px]' : ''} mb-1`}
              >
                <FileUploaderInAttachmentWrapper
                  fileConfig={fileConfig}
                  value={attachmentFiles}
                  onChange={
                    setAttachmentFiles
                  }
                />
              </div>
            )}

            <Textarea
              className={`
                block w-full px-2 pr-[118px] py-[7px]
                leading-5 max-h-none text-base
                text-gray-700 outline-none appearance-none
                resize-none
                ${visionConfig?.enabled && 'pl-12'}
              `}
              value={query}
              onChange={handleContentChange}
              onKeyUp={handleKeyUp}
              onKeyDown={handleKeyDown}
              autoSize
            />

            <div className="absolute bottom-2 right-6 flex items-center h-8">

              <div
                className={`${s.count} mr-3 h-5 leading-5 text-sm bg-gray-50 text-gray-500 px-2 rounded`}
              >
                {query.trim().length}
              </div>

              <Tooltip
                selector="send-tip"
                htmlContent={
                  <div>
                    <div>
                      {t('common.operation.send')}
                      {' '}Enter
                    </div>
                    <div>
                      {t('common.operation.lineBreak')}
                      {' '}Shift Enter
                    </div>
                  </div>
                }
              >
                <div
                  className={`${s.sendBtn} w-8 h-8 cursor-pointer rounded-md`}
                  onClick={handleSend}
                />
              </Tooltip>

            </div>

          </div>

        </div>
      )}

    </div>
  )
}

export default React.memo(Chat)
