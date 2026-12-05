
'use client'

import React, { useEffect, useRef, useState } from 'react'
import s from './tarot-cards.module.css'

interface TarotResult {
  name: string
  orientation?: string
  theme?: string
  meaning?: string
  reflection?: string
}

interface TarotCardsProps {
  onSelect: (choice: string) => boolean
  onAction?: (action: string) => boolean
  result?: TarotResult | null
  selectedChoice?: string
  isResponding?: boolean
  disabled?: boolean
  actionDisabled?: boolean
  selectionFailed?: boolean
}

const TarotCards = ({
  onSelect,
  onAction,
  result = null,
  selectedChoice,
  isResponding = false,
  disabled = false,
  actionDisabled = false,
  selectionFailed = false,
}: TarotCardsProps) => {
  const [selected, setSelected] = useState<number | null>(null)
  const [failed, setFailed] = useState(false)

  const selectionLock = useRef(false)
  const responseStarted = useRef(false)

  const labels = ['Ⅰ', 'Ⅱ', 'Ⅲ']

  // Restore the actual historical selection
  const historicalSelection =
    selectedChoice &&
    ['1', '2', '3'].includes(selectedChoice)
      ? Number(selectedChoice) - 1
      : null

  const displayedSelection =
    historicalSelection ?? selected

  const hasFailed =
    failed || selectionFailed

  useEffect(() => {
    if (result) {
      selectionLock.current = true
      setFailed(false)
      return
    }

    if (isResponding) {
      responseStarted.current = true
      return
    }

    if (selectionFailed) {
      selectionLock.current = false
      responseStarted.current = false
      setSelected(null)
      setFailed(true)
      return
    }

    if (
      responseStarted.current &&
      !isResponding &&
      !result
    ) {
      selectionLock.current = false
      responseStarted.current = false
      setSelected(null)
      setFailed(true)
    }
  }, [
    isResponding,
    result,
    selectionFailed,
  ])

  // Send the selected card number to Dify
  const handleSelect = (index: number) => {
    if (
      selectionLock.current ||
      disabled ||
      isResponding ||
      result
    ) {
      return
    }

    selectionLock.current = true
    responseStarted.current = false
    setFailed(false)

    try {
      const accepted =
        onSelect(String(index + 1))

      if (!accepted) {
        selectionLock.current = false
        setSelected(null)
        setFailed(true)
        return
      }

      setSelected(index)
    }
    catch {
      selectionLock.current = false
      setSelected(null)
      setFailed(true)
    }
  }

  // Lifestyle actions are independent of card locking
  const handleAction = (action: string) => {
    if (
      isResponding ||
      actionDisabled ||
      !onAction
    ) {
      return
    }

    onAction(action)
  }

  return (
    <section className={s.container}>

      <div className={s.decorativeStar}>
        ☾ ✧
      </div>

      <h2 className={s.title}>
        今日塔罗仪式
      </h2>

      <p className={s.subtitle}>
        {result ? (
          <>
            属于你的今日灵感已经揭晓。
            <br />
            让这份灵感陪伴今天的生活。
          </>
        ) : (
          <>
            放慢呼吸，感受此刻的自己。
            <br />
            凭直觉，选择一张属于你的卡牌。
          </>
        )}
      </p>

      <div className={s.cardRow}>

        {[0, 1, 2].map((index) => {
          const isSelected =
            displayedSelection === index

          const isDimmed =
            displayedSelection !== null &&
            !isSelected

          const isFlipped =
            isSelected && Boolean(result)

          const isLoading =
            isSelected &&
            isResponding &&
            !result

          const cardClass = [
            s.card,
            isSelected ? s.selected : '',
            isDimmed ? s.dimmed : '',
            isFlipped ? s.flipped : '',
            isLoading ? s.loading : '',
          ].filter(Boolean).join(' ')

          return (
            <button
              key={index}
              type="button"
              className={cardClass}
              disabled={
                disabled ||
                isResponding ||
                selected !== null ||
                Boolean(result)
              }
              onClick={() => handleSelect(index)}
              aria-label={`选择第 ${index + 1} 张塔罗牌`}
              aria-pressed={isSelected}
            >

              <div className={s.cardInner}>

                <div className={s.cardBack}>
                  <img
                    src="/tarot/card-back.png"
                    alt={`塔罗牌背 ${index + 1}`}
                    draggable={false}
                  />
                </div>

                <div className={s.cardFront}>

                  <span className={s.cardSymbol}>
                    ✧
                  </span>

                  <span className={s.cardName}>
                    {result?.name || 'Acrana'}
                  </span>

                  <span className={s.cardOrientation}>
                    {result?.orientation || '正位'}
                  </span>

                </div>

              </div>

              <span className={s.cardLabel}>
                {labels[index]}
              </span>

            </button>
          )
        })}

      </div>

      <div
        className={s.status}
        aria-live="polite"
      >
        {result
          ? '属于你的今日塔罗已经揭晓。'
          : hasFailed
            ? '暂未确认抽牌结果，请先查询今日塔罗。'
            : isResponding || selected !== null
              ? '正在揭晓你的今日塔罗……'
              : disabled
                ? '这次选牌已结束或不再处于当前会话步骤。'
                : '轻触任意一张卡牌，开启今日灵感。'}
      </div>

      {hasFailed && !result && onAction && (
        <button
          type="button"
          className={s.actionButton}
          disabled={
            isResponding || actionDisabled
          }
          onClick={() =>
            handleAction('查询今日塔罗')
          }
        >
          查询今日塔罗
        </button>
      )}

      {result && (
        <div className={s.result}>

          <div className={s.resultTitle}>
            {result.name}
            （{result.orientation || '正位'}）
          </div>

          {result.theme && (
            <div className={s.resultTheme}>
              今日主题 · {result.theme}
            </div>
          )}

          <div className={s.divider} />

          {result.meaning && (
            <p className={s.resultText}>
              {result.meaning}
            </p>
          )}

          {result.reflection && (
            <p className={s.resultText}>
              今日反思：{result.reflection}
            </p>
          )}

          {onAction && (
            <>
              <div className={s.divider} />

              <p className={s.subtitle}>
                将今日塔罗融入你的生活
              </p>

              <div className={s.actions}>

                <button
                  type="button"
                  className={s.actionButton}
                  disabled={
                    isResponding || actionDisabled
                  }
                  onClick={() =>
                    handleAction('今日穿搭')
                  }
                >

                  <span className={s.actionIcon}>
                    👗
                  </span>

                  <span className={s.actionTitle}>
                    今日穿搭
                  </span>

                  <span className={s.actionSubtitle}>
                    Daily Outfit
                  </span>

                </button>

                <button
                  type="button"
                  className={s.actionButton}
                  disabled={
                    isResponding || actionDisabled
                  }
                  onClick={() =>
                    handleAction('今日活动')
                  }
                >

                  <span className={s.actionIcon}>
                    🌿
                  </span>

                  <span className={s.actionTitle}>
                    今日活动
                  </span>

                  <span className={s.actionSubtitle}>
                    Daily Activity
                  </span>

                </button>

              </div>
            </>
          )}

        </div>
      )}

      {result && (
        <p className={s.status}>
          塔罗仅供生活灵感与自我反思。
        </p>
      )}

      <div className={s.footer}>
        One card, endless possibilities.
      </div>

    </section>
  )
}

export default TarotCards
