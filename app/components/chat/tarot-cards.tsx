
'use client'

import React, { useRef, useState } from 'react'
import s from './tarot-cards.module.css'

interface TarotResult {
  name: string
  orientation?: string
  theme?: string
  meaning?: string
  reflection?: string
}

interface TarotCardsProps {
  onSelect: (choice: string) => void
  onAction?: (action: string) => void
  result?: TarotResult | null
  isResponding?: boolean
  disabled?: boolean
}

const TarotCards = ({
  onSelect,
  onAction,
  result = null,
  isResponding = false,
  disabled = false,
}: TarotCardsProps) => {
  const [selected, setSelected] = useState<number | null>(null)
  const selectionLock = useRef(false)

  const labels = ['Ⅰ', 'Ⅱ', 'Ⅲ']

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
    setSelected(index)

    onSelect(String(index + 1))
  }

  const handleAction = (action: string) => {
    if (isResponding || disabled) return
    onAction?.(action)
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
        放慢呼吸，感受此刻的自己。
        <br />
        凭直觉，选择一张属于你的卡牌。
      </p>

      <div className={s.cardRow}>

        {[0, 1, 2].map((index) => {
          const isSelected = selected === index
          const isDimmed =
            selected !== null && !isSelected

          const isFlipped =
            isSelected && Boolean(result)

          const isLoading =
            isSelected && isResponding && !result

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
        {selected === null
          ? '轻触任意一张卡牌，开启今日灵感。'
          : result
            ? '属于你的今日塔罗已经揭晓。'
            : isResponding
              ? '正在揭晓你的今日塔罗……'
              : '等待抽牌结果确认……'}
      </div>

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
                  disabled={isResponding || disabled}
                  onClick={() => handleAction('A')}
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
                  disabled={isResponding || disabled}
                  onClick={() => handleAction('B')}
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

      <div className={s.footer}>
        One card, endless possibilities.
      </div>

    </section>
  )
}

export default TarotCards
