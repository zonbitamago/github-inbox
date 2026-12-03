// 画面のテストで、一覧の絞り込みの選択欄（ui/MultiSelect。複数選べる。D-041）を操作する
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

/** 選択欄のボタン（読み上げの名前は「名前: 今の値」） */
export function filterButton(name: string): HTMLElement {
  return screen.getByRole('button', { name: new RegExp(`^${name}: `) })
}

/** 選択欄を開いて、選択肢を順に押す（開いたまま残す） */
export async function chooseFilter(name: string, ...options: string[]): Promise<void> {
  if (screen.queryByRole('group', { name }) === null) await userEvent.click(filterButton(name))
  const group = screen.getByRole('group', { name })
  for (const option of options) {
    await userEvent.click(within(group).getByRole('checkbox', { name: option }))
  }
}
