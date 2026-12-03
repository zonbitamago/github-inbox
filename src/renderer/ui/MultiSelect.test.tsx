import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { chooseFilter, filterButton } from '../../../test/support/filter-choices'
import { MultiSelect } from './MultiSelect'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const OPTIONS = [
  { value: 'open', label: 'オープン' },
  { value: 'merged', label: 'マージ済み' },
  { value: 'closed', label: 'クローズ' },
]

function Harness({ initial = [] }: { initial?: string[] }) {
  const [values, setValues] = useState<readonly string[]>(initial)
  return (
    <div>
      <MultiSelect
        label="状態"
        values={values}
        options={OPTIONS}
        noneLabel="すべて"
        manyLabel={(count) => `${count} 件`}
        onChange={setValues}
      />
      <output>{values.join(',')}</output>
      <button type="button">外</button>
    </div>
  )
}

const chosen = () => screen.getByRole('status').textContent

// component-frontend.md 2.3、D-041
describe('複数選べる選択欄（MultiSelect）', () => {
  it('何も選んでいなければ「すべて」、1つならその名前、2つ以上なら件数を出す', async () => {
    render(<Harness />)
    expect(filterButton('状態').textContent).toContain('すべて')
    await chooseFilter('状態', 'マージ済み')
    expect(filterButton('状態').textContent).toContain('マージ済み')
    await chooseFilter('状態', 'クローズ')
    expect(filterButton('状態').textContent).toContain('2 件')
    expect(filterButton('状態').getAttribute('aria-label')).toBe('状態: 2 件')
  })

  it('選んだ値は選択肢の並びで返し、もう一度押すと外す', async () => {
    render(<Harness />)
    await chooseFilter('状態', 'クローズ', 'オープン')
    expect(chosen()).toBe('open,closed')
    await chooseFilter('状態', 'クローズ')
    expect(chosen()).toBe('open')
  })

  it('開くと選択肢の一覧が出て、ボタンは開いていることを読み上げで伝える', async () => {
    render(<Harness initial={['merged']} />)
    expect(screen.queryByRole('group', { name: '状態' })).toBeNull()
    expect(filterButton('状態').getAttribute('aria-expanded')).toBe('false')
    await userEvent.click(filterButton('状態'))
    expect(filterButton('状態').getAttribute('aria-expanded')).toBe('true')
    const checked = screen
      .getAllByRole<HTMLInputElement>('checkbox')
      .map((checkbox) => checkbox.checked)
    expect(checked).toEqual([false, true, false])
    // キーボードで続けて選べるよう、最初の選択肢に移す
    expect(document.activeElement).toBe(screen.getByRole('checkbox', { name: 'オープン' }))
  })

  it('Esc で閉じ、ボタンにキーボードの位置を戻す', async () => {
    render(<Harness />)
    await userEvent.click(filterButton('状態'))
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('group', { name: '状態' })).toBeNull()
    expect(document.activeElement).toBe(filterButton('状態'))
  })

  it('外を押すと閉じる。ボタンをもう一度押しても閉じる', async () => {
    render(<Harness />)
    await userEvent.click(filterButton('状態'))
    await userEvent.click(screen.getByRole('button', { name: '外' }))
    expect(screen.queryByRole('group', { name: '状態' })).toBeNull()
    await userEvent.click(filterButton('状態'))
    await userEvent.click(filterButton('状態'))
    expect(screen.queryByRole('group', { name: '状態' })).toBeNull()
  })

  it('Tab で外に出ると閉じる', async () => {
    render(<Harness />)
    await userEvent.click(filterButton('状態'))
    await userEvent.tab()
    await userEvent.tab()
    await userEvent.tab()
    expect(screen.queryByRole('group', { name: '状態' })).toBeNull()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: '外' }))
  })

  it('開いた一覧が窓の右端からはみ出すなら、選択欄の右端にそろえる', async () => {
    render(<Harness />)
    await userEvent.click(filterButton('状態'))
    expect(screen.getByRole('group', { name: '状態' }).dataset['align']).toBeUndefined()
    await userEvent.click(filterButton('状態'))

    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(
      DOMRect.fromRect({ x: document.documentElement.clientWidth - 10, width: 200 }),
    )
    await userEvent.click(filterButton('状態'))
    expect(screen.getByRole('group', { name: '状態' }).dataset['align']).toBe('end')
  })
})
