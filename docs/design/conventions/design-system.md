# デザインシステム（design-system.md）

## ステータス

v1（B2 ティール）
最終更新: 2026-12-01　合意者: 依頼者（方向と見本。D-038）・技術者（CR-018）

- 入力: [non-functional.md](../quality/non-functional.md) 4.・Q-17、[component-frontend.md](../components/component-frontend.md)、decisions.md D-023・D-027・D-038
- 設計フレーム 付録3 の形に沿う。`docs/requirements/mockup/` の見た目は使わない（AGENTS.md）
- v0 の値は仮だった。⑮ で依頼者が見本（架空のデータの画面を並べたもの）を見て方向と色を選び、v1 にした（CR-018）。細かな値は、配布物の実機で依頼者が見て直し、ここに書き戻す（8.）

---

## 1. 方向

- キーワード: **白を基調に青緑の色味・くっきり・高い密度**（依頼者が見本から選んだ。D-038。v0 の「OS になじむ・落ち着き」は D-027 で決めたが、D-038 で置き換えた）
- 求める第一印象: 開発者の道具として締まって見える。一覧が広く、一度に多くの行が見える。切り替えて開いたとき、まず「自分待ち」と「受け取れていない」が目に入る
- 参照したいもの: OS の標準の書体、線で描いた小さなアイコン、等幅の書体（リポジトリと番号・取得の時刻）
- 避けたい印象: 色が多くてどこを見ればよいか分からない。面を色で塗りつぶす。グラデーション
- 色の使い方:
  - 主色（青緑）は、上の帯の地（ごく薄く）・今のタブの下線・検索の印・リポジトリと番号・絞り込みの文字・リンクのボタン・主なボタン・フォーカスに使う
  - 意味の色（自分待ちの理由、レビューの結果、CI の結果、受け取れていない表示）は v0 と同じ所だけに使う。完了（承認・CI の成功）は主色と紛れないように黄緑に寄せる
  - 出来事の種類と PR の状態は、色を付けずに文字で出す

---

## 2. カラートークン

CSS の変数として `src/renderer/styles/tokens.css` に置く。ライトとダークは `prefers-color-scheme` で切り替える（F-35）。設定の画面の配色で「ライト」「ダーク」を選んだときは、メインが Electron の `nativeTheme.themeSource` で OS の外観を上書きし、`prefers-color-scheme` もそれに従う。このため、選べるようにしてもトークンと CSS は変えない（CR-012）。

### 2.1 基本

| トークン名 | ライト | ダーク | 役割 | 使う場所 |
| --- | --- | --- | --- | --- |
| `color-bg` | `#FFFFFF` | `#111615` | 地色 | 画面の背景、一覧、検索の欄 |
| `color-surface` | `#F3F7F6` | `#182120` | 面 | 設定の区切り、ボタンの地、入力欄の地 |
| `color-surface-hover` | `#EEF6F4` | `#1C2826` | 面（指したとき） | 一覧の行・ボタンを指したとき |
| `color-surface-selected` | `#DCF5F0` | `#103B35` | 面（選んだとき） | デスクトップ通知から開いた出来事の強調 |
| `color-border` | `#E2E8E7` | `#24302D` | 罫線 | 区切り線・枠 |
| `color-toolbar` | `#F0FAF8` | `#142220` | 上の帯 | タブと設定のボタンの帯、各画面の上の帯（Mac ではタイトルバーを兼ねる） |
| `color-toolbar-border` | `#D5EEE9` | `#1F3330` | 上の帯の罫線 | 上の帯の下の線 |
| `color-toolbar-hover` | `#DFF3EF` | `#1C2F2C` | 上の帯（指したとき） | 上の帯のタブ・アイコンのボタンを指したとき |
| `color-chip` | `#EFFAF7` | `#152120` | 丸い選択欄 | 絞り込みの選択欄の地 |
| `color-chip-border` | `#D5EEE9` | `#22342F` | 丸い選択欄の枠 | 絞り込みの選択欄の枠 |
| `color-text` | `#111827` | `#E4EEEC` | 本文 | 通常の文字 |
| `color-text-mute` | `#5B6474` | `#97A8A4` | 補助 | 時刻・誰が・抜粋・注釈・PR の状態・選んでいないタブ |
| `color-primary` | `#0F766E` | `#2DD4BF` | 主色 | 主なボタン・リンク・今のタブの下線・検索の印・リポジトリと番号・絞り込みの文字・アイコンのボタン |
| `color-on-primary` | `#FFFFFF` | `#042F2A` | 主色の上の文字 | 主なボタンの文字 |
| `color-danger` | `#C9302C` | `#FF6B61` | 失敗・警告 | 失敗、受け取れていない（認証切れなど）、行の印（修正依頼・CI 失敗） |
| `color-warning` | `#A36100` | `#E8A13A` | 注意 | 受け取れていない（ネットワーク・利用制限） |
| `color-success` | `#4D7C0F` | `#A3D95F` | 完了 | 行の印（承認・CI の成功） |
| `color-focus` | `#0F766E` | `#2DD4BF` | フォーカスの輪 | キーボードで選んでいる所 |

- 文字と地のコントラスト比は、ライト・ダークとも 4.5 以上（⑮ で計算して確かめた。`color-text-mute` と `color-surface-selected` のダークが一番低く 4.98）

### 2.2 ラベル（Badge）

ラベルは「地の色（薄い）＋文字の色（濃い）」の組で使う。地と文字の組を崩さない。

| トークン名 | 使う場所 |
| --- | --- |
| `color-badge-neutral-bg`・`color-badge-neutral-fg` | CI の結果（成功・失敗以外の値）、レビューの結果「コメントのみ」、自分待ちの理由「アサイン」、チーム宛て、bot |
| `color-badge-primary-bg`・`color-badge-primary-fg` | 自分待ちの理由「レビュー依頼に未対応」 |
| `color-badge-danger-bg`・`color-badge-danger-fg` | 自分待ちの理由「修正依頼あり」「CI 失敗」、レビューの結果「修正依頼」、CI の結果 `failure`・`timed_out`・`startup_failure` |
| `color-badge-success-bg`・`color-badge-success-fg` | 自分待ちの理由「承認済み」、レビューの結果「承認」、CI の結果 `success` |

- 出来事の種類と PR の状態はラベルにせず、文字で出す（v0 では neutral のラベルだった。CR-018）
- 地と文字のコントラスト比は、ライト・ダークとも 6 以上

| 組 | ライト（地・文字） | ダーク（地・文字） |
| --- | --- | --- |
| neutral | `#F1F3F4`・`#475055` | `#1F2927`・`#C3CFCC` |
| primary | `#DCF5F0`・`#0B5F57` | `#103B35`・`#7EEADB` |
| danger | `#FBE9E8`・`#A42622` | `#4A2222`・`#FF9A92` |
| success | `#E8F5E2`・`#3F6212` | `#24361A`・`#B0E07C` |
- CI の結果の値と色の対応は上の表だけ。ほかの値（`cancelled`・`skipped` など）は neutral（business-data.md 2.3。値はそのまま出す）

---

## 3. タイポグラフィ（書体のロール）

書体は OS の標準を使う（読み込まない。S-04）。

- 本文の書体: `-apple-system, BlinkMacSystemFont, "Segoe UI", "Hiragino Sans", "Hiragino Kaku Gothic ProN", "Yu Gothic UI", Meiryo, sans-serif`
- 数値・コードの書体: `ui-monospace, "SF Mono", Menlo, Consolas, monospace`

| ロール | トークン名 | 大きさ | 太さ | 行間 | 使う場所 |
| --- | --- | --- | --- | --- | --- |
| 見出し（大） | `font-title` | 16px | 600 | 1.4 | 画面の名前 |
| 見出し（小） | `font-heading` | 14px | 600 | 1.4 | 一覧の見出し（左右に並べるとき）、設定の節 |
| 本文 | `font-body` | 13px | 400 | 1.5 | 通常の文字。行のタイトルは太さだけ 500 にする |
| 補助・注釈 | `font-caption` | 12px | 400 | 1.4 | 行の2行目・時刻・絞り込みの選択欄 |
| ラベル | `font-badge` | 11px | 600 | 1.4 | ラベル |
| 数値・コード | `font-mono` | 12px | 400 | 1.4 | リポジトリと番号、PR の一覧の期間と取得の時刻 |

---

## 4. スケール（余白・角丸・影）

- 余白: `space-1`=4px／`space-2`=8px／`space-3`=12px／`space-4`=16px／`space-5`=24px
- 上の帯: `space-toolbar`=44px（上の帯の高さ。Mac ではタイトルバーを兼ね、信号のボタンをこの高さの中ほどに置く）／`space-window-controls`=80px（Mac で、上の帯の左に空ける幅。信号のボタンの分）
- アイコンの大きさは `space-4`（16px。行の印・ボタン）と `space-3`（12px。選択欄の印）を使う
- 角丸: `radius-sm`=4px（ラベル）／`radius-md`=6px（ボタン・入力欄・検索の欄）／`radius-lg`=10px（ダイアログ）／`radius-full`=999px（丸い選択欄）
- 影: `shadow-1`（浮いた帯・トースト）／`shadow-2`（ダイアログ）。⑭ ではトースト・ダイアログを作らなかったため、`radius-lg`・`shadow-1`・`shadow-2` は、どの部品も使っていない（⑮ の統合レビューで確かめた。作るときのために残す）。値（ライト: `0 1px 3px` 黒 12%／`0 8px 24px` 黒 18%。ダーク: 同じ形で 50%／60%）
- 一覧の1行の高さは決めない（文字の量で変わる）。行の上下の余白は `space-2`
- **中間の値を勝手に作らない**。足りなければトークンを足し、ここを直してから使う

---

## 5. 名前の決まり

- 形: `{種別}-{意味}`（例: `color-border`、`space-3`、`font-body`）。CSS の変数では `--color-border` のように書く
- 部品に値（`#FFFFFF`・`13px` など）を直接書かない。必ずトークンを使う（coding-standards.md 7.）
- 部品だけで使う色・余白を、部品の中で作らない。要るならここに足すことを技術者に提案する
- 例外: 罫線の 1px と、フォーカスの輪（6.）・今のタブの下線の 2px は、トークンにせず値を書いてよい（coding-standards.md 9. の検査も通す。⑮ で書き戻した）。アイコンの SVG の中の座標と線の太さ（`viewBox="0 0 24 24"` の中の数）は、絵の形なのでトークンにしない

---

## 6. 状態の見せ方

| 状態 | 見せ方 |
| --- | --- |
| 指したとき（hover） | 地の色を `color-surface-hover` にする（上の帯の中は `color-toolbar-hover`） |
| フォーカス | `color-focus` の2px の輪を、2px 離して出す。**必ず見えるようにする**（消さない） |
| 使えない（disabled） | 不透明度 0.5。指しても変わらない |
| 今のタブ | 文字を `color-text` の太字にし、下に `color-primary` の 2px の線。選んでいないタブは `color-text-mute` |
| 読み込み中 | 一覧の上に文字（「取得しています」など）。一覧は前の内容を残したまま重ねる（⑭ では回る印の `Spinner` を作らず、文字にした。⑮ で書き戻した） |
| 失敗 | `color-danger` の文字と、何をすればよいかの一言（例: 「サインインし直す」） |
| 受け取れていない（N-08） | 上の帯のすぐ下に帯（`Banner`）。`auth_failed` は `color-danger`、`offline`・`rate_limited`・`github_error` は `color-warning`、`syncing`（取り込み中）は neutral |
| デスクトップ通知の失敗（N-09） | 帯。`color-warning` |
| 新しい版（F-31） | 帯。地は `color-badge-primary-bg`、文字は `color-badge-primary-fg` |
| 行の印 | 行の左に 16px のアイコン。色は意味の色だけ（下の表） |
| アイコン | 線で描いた SVG を `ui/Icon` に直接書く（部品は足さない）。色は `currentColor`。文字の無いボタン（設定）は読み上げの名前を付ける。リロード・コピーはアイコンと文字の両方を出す |
| 案内の手順の一覧（`ui/StepList`。CR-019） | 左の列（地は `color-toolbar`、右に `color-toolbar-border` の線）に並べる。済ませた手順は `color-primary` の丸にチェック、飛ばした手順は `color-text-mute` の輪に番号で文字は `color-text`、今の手順は地を `color-surface-selected` にして文字を太字・輪を `color-primary`、この後の手順は `color-text-mute` の輪と文字。読み上げでは今の手順に `aria-current="step"`、済ませた・飛ばしたことを文字で添える |
| 手順が1つの画面（`ui/Card`。CR-019） | 地を `color-surface` にし、真ん中に `color-bg` のカード（`color-border` の線・`radius-lg`・`shadow-1`） |

行の印（`ui/Icon` の名前と色）:

| 行 | 印 | 色 |
| --- | --- | --- |
| PR（自分待ちの理由あり） | 輪の中に点 | 1つ目の理由の色（レビュー依頼に未対応 `color-primary`、修正依頼あり・CI 失敗 `color-danger`、承認済み `color-success`、アサイン `color-text-mute`） |
| PR（オープン） | 輪 | `color-text-mute` |
| PR（下書き） | 点線の輪 | `color-text-mute` |
| PR（マージ済み） | 輪の中にチェック | `color-text-mute` |
| PR（クローズ） | 輪の中にバツ | `color-text-mute` |
| 出来事（レビュー依頼） | 目 | `color-primary` |
| 出来事（レビュー・CI の結果） | 承認・成功はチェック、修正依頼・失敗はバツ、ほかは吹き出し（レビュー）・輪（CI） | 結果のラベルと同じ色（2.2） |
| 出来事（コメント・参加中の PR への発言） | 吹き出し | `color-text-mute` |
| 出来事（メンション） | ＠ | `color-text-mute` |
| 出来事（アサイン） | 人 | `color-text-mute` |

---

## 7. ここには書かないこと（人間判断に残す）

- 実際の見え（色の強さ、コントラスト、余白の詰まり具合、ダークモードでの見え）
- ラベルが意図どおりに読めるか、目が向くべき所に向くか
- → 実機の画面を依頼者が見て判断し、決まった値をここに書き戻す（⑭・⑮）

---

## 8. 変更履歴

| 日付 | 変更した内容 | 理由 | 影響範囲 |
| --- | --- | --- | --- |
| 2026-11-26 | v0（仮）を起票 | ⑪ 規約設計 | 全画面 |
| 2026-11-26 | 帯の色を状態ごとに1つに決め、アイコンを使わないことにした | ⑫ 設計レビュー DR-18 | 帯・ボタン |
| 2026-11-26 | ラベル（2.2）と影（4.）の値（仮）を置き、`src/renderer/styles/tokens.css` を作った。書体のトークンは `font` の一括指定（太さ 大きさ/行間 書体）の形にした | ⑬ B4 | 全画面 |
| 2026-11-27 | 2. に、設定で選んだ画面の配色が `prefers-color-scheme` に効く仕組みを書いた。トークンの名前と値は変えていない | CR-012・D-034 | 全画面 |
| 2026-11-30 | 5. に 1px・2px の例外を、6. に読み込み中を文字で出すことを、4. に使っていないトークンを書いた。トークンの名前と値は変えていない | ⑮ の統合レビュー（integration-review.md IR-26・IR-27） | 文書だけ |
| 2026-12-01 | v1（B2 ティール）。方向（1.）、色の全部の値、`font-badge` の行間を変えた。`color-toolbar`・`color-toolbar-border`・`color-toolbar-hover`・`color-chip`・`color-chip-border`・`space-toolbar`・`space-window-controls`・`radius-full` を足した。アイコンを使うことにし（6.）、出来事の種類と PR の状態をラベルから文字にした（2.2） | CR-018・D-038（受け入れの期間中に依頼者が見本から選んだ） | 全画面 |
| 2026-12-01 | 6. に、使い始めの案内の手順の一覧と、手順が1つの画面のカードの見せ方を足した。トークンの名前と値は変えていない | CR-019・D-039（受け入れの期間中に依頼者が見本から選んだ） | 使い始めの案内・認証し直す画面・キーチェーンの案内 |
