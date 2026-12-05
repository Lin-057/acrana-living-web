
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
import type { ChatItem, VisionFile, VisionSettings } from '@/types/app'
import { TransferMethod } from '@/types/app'
import Tooltip from '@/app/components/base/tooltip'
import Toast from '@/app/components/base/toast'
import ChatImageUploader from '@/app/components/base/image-uploader/chat-image-uploader'
import ImageList from '@/app/components/base/image-uploader/image-list'
import { useImageFiles } from '@/app/components/base/image-uploader/hooks'
import FileUploaderInAttachmentWrapper from '@/app/components/base/file-uploader-in-attachment'
import type { FileEntity, FileUpload } from '@/app/components/base/file-uploader-in-attachment/types'
import { getProcessedFiles } from '@/app/components/base/file-uploader-in-attachment/utils'

interface TarotResult {
  name: string
  orientation?: string
  theme?: string
  meaning?: string
  reflection?: string
}

// Identify the card selection message
const isTarotSelection = (content: string) => {
  return (
    content.includes('请选择你的今日塔罗') &&
    content.includes('1') &&
    content.includes('2') &&
    content.includes('3')
  )
}

// Extract the confirmed tarot result
const parseTarotResult = (
  content: string,
): TarotResult | null => {
  if (!content) return null

  const nameMatch = content.match(
    /今日塔罗[：:]\s*([^（(\n]+)[（(](正位|逆位)[）)]/,
  )

  if (!nameMatch) return null

  const cleanContent = content.replace(/\*\*/g, '')

  const themeMatch = cleanContent.match(
    /今日主题[：:]\s*([^\n]+)/,
  )

  const meaningMatch = cleanContent.match(
    /牌义解读[：:]\s*([^\n]+)/,
  )

  const reflectionMatch = cleanContent.match(
    /今日反思[：:]\s*([^\n]+)/,
  )

  return {
    name: nameMatch[1].trim(),
    orientation: nameMatch[2],
    theme: themeMatch?.[1]?.trim() || '',
    meaning: meaningMatch?.[1]?.trim() || '',
    reflection: reflectionMatch?.[1]?.trim() || '',
  }
}

export interface IChatProps {
  chatList: ChatItem[]
  feedbackDisabled?: boolean
  isHideSendInput?: boolean
  onFeedback?: FeedbackFunc
  checkCanSend?: () => boolean
  onSend?: (message: string, files: VisionFile[]) => void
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

  const [query, setQuery] = React.useState('')
  const queryRef = useRef('')

  // Tarot selection state
  const [tarotSelection, setTarotSelection] =
    React.useState<{
      messageId: string
      choice: string
    } | null>(null)

  const tarotSendLock = useRef(false)

  const handleContentChange = (e: any) => {
    const value = e.target.value
    setQuery(value)
    queryRef.current = value
  }

  const logError = (message: string) => {
    notify({
      type: 'error',
      message,
      duration: 3000,
    })
  }

  const valid = () => {
    const query = queryRef.current
    if (!query || query.trim() === '') {
      logError(t('app.errorMessage.valueOfVarRequired'))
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

  const [attachmentFiles, setAttachmentFiles] =
    React.useState<FileEntity[]>([])

  // Clear local tarot state when changing conversations
  useEffect(() => {
    if (
      tarotSelection &&
      !chatList.some(
        item => item.id === tarotSelection.messageId,
      )
    ) {
      setTarotSelection(null)
      tarotSendLock.current = false
    }
  }, [chatList, tarotSelection])

  // Release the request lock after the response
  useEffect(() => {
    if (!isResponding) {
      tarotSendLock.current = false
    }
  }, [isResponding, chatList])

  const handleSend = () => {
    if (
      !valid() ||
      (checkCanSend && !checkCanSend())
    ) {
      return
    }

    const hasPendingImageUploads = files.some(
      file => file.progress !== -1 && file.progress < 100,
    )

    const hasPendingAttachmentUploads =
      attachmentFiles.some(
        file => file.progress !== -1 && file.progress < 100,
      )

    if (
      hasPendingImageUploads ||
      hasPendingAttachmentUploads
    ) {
      logError(t('app.errorMessage.waitForFileUpload'))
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

    onSend(queryRef.current, combinedFiles)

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
          item.transferMethod === TransferMethod.local_file &&
          !item.uploadedId,
      )
    ) {
      setAttachmentFiles([])
    }
  }

  const handleKeyUp = (e: any) => {
    if (e.code === 'Enter') {
      e.preventDefault()

      if (!e.shiftKey && !isUseInputMethod.current) {
        handleSend()
      }
    }
  }

  const handleKeyDown = (e: any) => {
    isUseInputMethod.current = e.nativeEvent.isComposing

    if (e.code === 'Enter' && !e.shiftKey) {
      const result = query.replace(/\n$/, '')
      setQuery(result)
      queryRef.current = result
      e.preventDefault()
    }
  }

  const suggestionClick = (suggestion: string) => {
    setQuery(suggestion)
    queryRef.current = suggestion
    handleSend()
  }

  // Send tarot commands without attaching pending files
  const sendTarotCommand = (command: string) => {
    if (
      isResponding ||
      isHideSendInput ||
      tarotSendLock.current
    ) {
      return false
    }

    if (checkCanSend && !checkCanSend()) {
      return false
    }

    tarotSendLock.current = true

    try {
      onSend(command, [])
      return true
    }
    catch {
      tarotSendLock.current = false
      logError('消息发送失败，请稍后重试。')
      return false
    }
  }

  const handleTarotSelect = (
    messageId: string,
    choice: string,
  ) => {
    if (sendTarotCommand(choice)) {
      setTarotSelection({
        messageId,
        choice,
      })
    }
  }

  const handleTarotAction = (action: string) => {
    sendTarotCommand(action)
  }

  return (
    <div className={cn(!feedbackDisabled && 'px-3.5', 'h-full')}>

      {/* Chat List */}
      <div className="h-full space-y-[30px]">

        {chatList.map((item, index) => {
          const isLast = index === chatList.length - 1

          if (item.isAnswer) {

            // Display interactive tarot selection
            if (
              isTarotSelection(item.content) &&
              !(isLast && isResponding)
            ) {
              const nextQuestion = chatList[index + 1]
              const nextAnswer = chatList[index + 2]

              const hasChoice = Boolean(
                nextQuestion &&
                !nextQuestion.isAnswer &&
                ['1', '2', '3'].includes(
                  nextQuestion.content.trim(),
                ),
              )

              const isCurrentSelection =
                tarotSelection?.messageId === item.id

              const hasFinishedAnswer = Boolean(
                nextAnswer &&
                nextAnswer.isAnswer &&
                !(
                  isResponding &&
                  index + 2 === chatList.length - 1
                ),
              )

              const tarotResult =
                hasChoice &&
                hasFinishedAnswer &&
                nextAnswer
                  ? parseTarotResult(nextAnswer.content)
                  : null

              const waitingForResult = Boolean(
                isCurrentSelection &&
                isResponding &&
                !tarotResult,
              )

              const selectionFailed = Boolean(
                isCurrentSelection &&
                hasFinishedAnswer &&
                !tarotResult &&
                !isResponding,
              )

              return (
                <div key={item.id}>
                  <TarotCards
                    onSelect={choice =>
                      handleTarotSelect(item.id, choice)
                    }
                    onAction={
                      tarotResult &&
                      index + 2 === chatList.length - 1
                        ? handleTarotAction
                        : undefined
                    }
                    result={tarotResult}
                    isResponding={waitingForResult}
                    disabled={
                      isHideSendInput ||
                      Boolean(isResponding) ||
                      !isLast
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

            // Avoid repeating a confirmed result already
            // displayed inside the tarot component
            const previousQuestion = chatList[index - 1]
            const previousAnswer = chatList[index - 2]

            const confirmedResult =
              !(isLast && isResponding)
                ? parseTarotResult(item.content)
                : null

            const isRenderedInTarotCards = Boolean(
              confirmedResult &&
              previousQuestion &&
              !previousQuestion.isAnswer &&
              ['1', '2', '3'].includes(
                previousQuestion.content.trim(),
              ) &&
              previousAnswer &&
              previousAnswer.isAnswer &&
              isTarotSelection(previousAnswer.content),
            )

            if (isRenderedInTarotCards) {
              return null
            }

            // Standard Dify answer
            return (
              <div key={item.id}>
                <Answer
                  item={item}
                  feedbackDisabled={feedbackDisabled}
                  onFeedback={onFeedback}
                  isResponding={isResponding && isLast}
                  suggestionClick={suggestionClick}
                />

                {/* Lifestyle buttons for existing tarot */}
                {confirmedResult && isLast && (
                  <div className="grid grid-cols-2 gap-3 mt-4">

                    <button
                      type="button"
                      disabled={
                        isResponding || isHideSendInput
                      }
                      onClick={() =>
                        handleTarotAction('A')
                      }
                      className="rounded-xl border border-[#C5D5BB] bg-[#DCE9D5] px-3 py-4 text-[#405B43] transition-colors hover:bg-[#C9DCBF] disabled:opacity-50"
                    >
                      <div className="text-xl">👗</div>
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
                        isResponding || isHideSendInput
                      }
                      onClick={() =>
                        handleTarotAction('B')
                      }
                      className="rounded-xl border border-[#C5D5BB] bg-[#DCE9D5] px-3 py-4 text-[#405B43] transition-colors hover:bg-[#C9DCBF] disabled:opacity-50"
                    >
                      <div className="text-xl">🌿</div>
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

          // Hide the numeric selection message when
          // it was generated by clicking a tarot card
          if (
            tarotSelection &&
            index > 0 &&
            chatList[index - 1].id ===
              tarotSelection.messageId &&
            item.content.trim() ===
              tarotSelection.choice
          ) {
            return null
          }

          return (
            <Question
              key={item.id}
              id={item.id}
              content={item.content}
              useCurrentUserAvatar={useCurrentUserAvatar}
              imgSrcs={
                item.message_files &&
                item.message_files.length > 0
                  ? item.message_files.map(item => item.url)
                  : []
              }
            />
          )
        })}

      </div>

      {
        !isHideSendInput && (
          <div className='fixed z-10 bottom-0 left-1/2 transform -translate-x-1/2 pc:ml-[122px] tablet:ml-[96px] mobile:ml-0 pc:w-[794px] tablet:w-[794px] max-w-full mobile:w-full px-3.5'>

            <div className='p-[5.5px] max-h-[150px] bg-white border-[1.5px] border-gray-200 rounded-xl overflow-y-auto'>

              {
                visionConfig?.enabled && (
                  <>
                    <div className='absolute bottom-2 left-2 flex items-center'>
                      <ChatImageUploader
                        settings={visionConfig}
                        onUpload={onUpload}
                        disabled={
                          files.length >=
                          visionConfig.number_limits
                        }
                      />

                      <div className='mx-1 w-[1px] h-4 bg-black/5' />
                    </div>

                    <div className='pl-[52px]'>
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
                )
              }

              {
                fileConfig?.enabled && (
                  <div className={`${visionConfig?.enabled ? 'pl-[52px]' : ''} mb-1`}>
                    <FileUploaderInAttachmentWrapper
                      fileConfig={fileConfig}
                      value={attachmentFiles}
                      onChange={setAttachmentFiles}
                    />
                  </div>
                )
              }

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

                <div className={`${s.count} mr-3 h-5 leading-5 text-sm bg-gray-50 text-gray-500 px-2 rounded`}>
                  {query.trim().length}
                </div>

                <Tooltip
                  selector='send-tip'
                  htmlContent={
                    <div>
                      <div>
                        {t('common.operation.send')} Enter
                      </div>
                      <div>
                        {t('common.operation.lineBreak')} Shift Enter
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
        )
      }
    </div>
  )
}

export default React.memo(Chat)
