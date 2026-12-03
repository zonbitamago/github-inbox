import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
} from 'react'
import { Icon } from './Icon'
import type { SelectOption } from './Select'
import styles from './MultiSelect.module.css'

/**
 * 一覧の絞り込みの、複数選べる選択欄（component-frontend.md 2.3。D-041）。
 * 検索の欄と同じ形で名前を中に書き、今の値（何も選んでいなければ noneLabel、1つならその名前、2つ以上なら件数）の幅にする（CR-020）。
 * 押すとチェックボックスの一覧が下に開く（窓の右端からはみ出すなら、選択欄の右端にそろえる）。
 * Esc・外を押す・Tab で外に出ると閉じる。値は選択肢の並びで返す
 */
export function MultiSelect({
  label,
  values,
  options,
  noneLabel,
  manyLabel,
  onChange,
}: {
  label: string
  values: readonly string[]
  options: readonly SelectOption[]
  /** 何も選んでいないときの値の表し方（「すべて」） */
  noneLabel: string
  /** 2つ以上選んだときの値の表し方（「2 件」） */
  manyLabel: (count: number) => string
  onChange: (values: string[]) => void
}) {
  const listId = useId()
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  // 開いたら、窓の右端からはみ出すかを見て、はみ出すなら右端にそろえる（左右に並べたときの右端の選択欄）。
  // 一覧は開くたびに作り直すので、印は閉じると消える
  useLayoutEffect(() => {
    const list = listRef.current
    if (!open || list === null) return
    if (list.getBoundingClientRect().right > document.documentElement.clientWidth) {
      list.dataset['align'] = 'end'
    }
  }, [open])

  // 開いたら、キーボードで続けて選べるよう最初の選択肢に移す
  useEffect(() => {
    if (open) listRef.current?.querySelector('input')?.focus()
  }, [open])

  // 外を押したら閉じる
  useEffect(() => {
    if (!open) return
    const closeOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && rootRef.current?.contains(event.target) === true) return
      setOpen(false)
    }
    document.addEventListener('pointerdown', closeOutside)
    return () => document.removeEventListener('pointerdown', closeOutside)
  }, [open])

  const chosen = options.filter((option) => values.includes(option.value))
  const summary =
    chosen.length === 0
      ? noneLabel
      : chosen.length === 1
        ? (chosen[0]?.label ?? noneLabel)
        : manyLabel(chosen.length)

  const toggle = (value: string, checked: boolean) =>
    onChange(
      options
        .map((option) => option.value)
        .filter((candidate) => (candidate === value ? checked : values.includes(candidate))),
    )

  const closeOnEscape = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || !open) return
    event.stopPropagation()
    setOpen(false)
    buttonRef.current?.focus()
  }

  // Tab などでキーボードの位置が外に出たら閉じる（中の地を押したときは移る先が無いので閉じない）
  const closeOnLeave = (event: FocusEvent) => {
    const next = event.relatedTarget
    if (next instanceof Node && rootRef.current?.contains(next) !== true) setOpen(false)
  }

  return (
    <div ref={rootRef} className={styles.root} onKeyDown={closeOnEscape} onBlur={closeOnLeave}>
      <button
        ref={buttonRef}
        type="button"
        className={styles.chip}
        aria-label={`${label}: ${summary}`}
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen(!open)}
      >
        <span className={styles.chipLabel}>{label}</span>
        <span className={styles.value}>{summary}</span>
        <span className={styles.chevron}>
          <Icon name="chevron" size="sm" />
        </span>
      </button>
      {open ? (
        <div ref={listRef} id={listId} role="group" aria-label={label} className={styles.list}>
          {options.map((option) => (
            <label key={option.value} className={styles.option}>
              <input
                type="checkbox"
                className={styles.checkbox}
                checked={values.includes(option.value)}
                onChange={(event) => toggle(option.value, event.target.checked)}
              />
              <span>{option.label}</span>
            </label>
          ))}
        </div>
      ) : null}
    </div>
  )
}
