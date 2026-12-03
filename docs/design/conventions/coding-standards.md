# コーディング規約（coding-standards.md）

- 作成: 2026-11-26（⑪ 規約設計）
- 入力: ADR-003・007・009〜014、[component-backend.md](../components/component-backend.md)、[component-frontend.md](../components/component-frontend.md)、[domain-model.md](../components/domain-model.md)
- 状態: 技術者が確認済み（2026-11-26）。「AI案」と書いた項目も技術者がこの内容で確認した（道具は ADR-014 で技術者が決めた）
- 更新: 2026-11-26 ⑫ の設計レビューを反映（DR-13・14）。2026-11-26 ⑭ S1 の後、10. の観点の多くを 9. の機械の検査に移した（技術者が決めた）
- 更新: 2026-11-30 ⑭ S7a で、10. の Hardened Runtime・許可を 9. のテストに移し、10. と PR のひな形から外した（技術者が決めた）
- 更新: 2026-11-30 ⑮ の統合レビューで、IPC の受け口の書き漏らし（型）と、デスクトップ通知と画面の言葉のずれ（契約のテスト）を 9. に足した（技術者が決めた。integration-review.md IR-29・IR-30）
- 更新: 2026-12-03 ⑮ 版を出す流れを整え、公開前の見直しの #3・#4 と Release の説明を 9. に足した。ファイル名の検査は git が見ているファイルだけにした（技術者が決めた）

**機械で拾えるものは ESLint・Prettier・TypeScript・テストで CI に強制する**（設計フレーム ⑪）。一覧は 9.。人が PR で見るのは、機械に移せない 10. の観点だけにする。新しい決まりを足すときは、まず機械で確かめられないかを考え、できないときは 10. に理由を書く。

---

## 1. 道具と版

| 項目 | 決まり | 判断 |
| --- | --- | --- |
| 言語 | TypeScript（strict）。JavaScript のファイルは設定ファイルだけ | Q-16 |
| 開発とビルド | electron-vite（メイン・preload・画面）＋ electron-builder（配布物） | ADR-014 |
| Node.js | 24 系（Electron 45 に入っている Node.js と同じ系統）。版を書いたファイルを ⑬ でリポジトリに置く | AI案 |
| パッケージ管理 | npm（`package-lock.json` をコミットする） | AI案 |
| 画面 | React（関数の部品だけ） | ADR-003 |
| 入力の検査 | zod | ipc-contract.md |
| HTTP | Node.js の `fetch`（Octokit などは使わない。使う API が少なく、利用制限の管理を自分で持つため） | AI案 |
| ログ | 自前の小さな仕組み（1行1件の JSON、1日1ファイル、7日で消す、トークンの形を消す）。部品を入れない | AI案 |
| CSS | CSS Modules ＋ design-system.md の CSS の変数 | AI案 |
| 状態 | React 標準（`useSyncExternalStore`） | ADR-012 |

**ここに無い部品（npm のパッケージ）を足すときは、先に技術者に聞く**。開発だけで使う道具（テスト・lint の補助）も同じ。⑬ で入れた部品の一覧は build-plan.md 10.。

開発の始め方: `npm ci` → `npm run dev`。Electron 45 は、入れたときではなく初めて使うときに本体を取りに行くため、`dev`・`preview` の前に `install-electron` を動かす（`package.json` の `predev`・`prepreview`。取得済みなら何もしない）。

---

## 2. 置き場所と境界

- フォルダの構成は component-backend.md 3. と component-frontend.md 7. に従う。**新しいフォルダを作るときは、先にその文書を直す**
- どのフォルダがどこを import してよいかは、component-backend.md 3.1 と component-frontend.md 7. の「読んでよい向き」の表に従う。表に無い向き・循環した import は、構造の検査（dependency-cruiser）が止める
- `src/main/core/` は I/O を持たない（ネットワーク・ファイル・時計・Electron・`process` に触れない）。今の時刻が要る関数は、引数で `now` を受け取る（ADR-011）。詳しくは `src/main/core/CLAUDE.md`
- `src/shared/` は画面とメインの契約。**文書（domain-model.md・ipc-contract.md）を先に直してから**コードを直す。詳しくは `src/shared/CLAUDE.md`
- GitHub に問い合わせるのは `src/main/github/` だけ。使う API は github-api.md にあるものだけ。足すときは文書を先に直す
- 画面の Feature どうしは直接 import しない。共有するものは `main-store/` か `ui/` に置く（component-frontend.md 7.）
- `ui/` の部品は業務の言葉（出来事・自分待ちなど）を知らない

---

## 3. 名前

- 識別子（変数・関数・型・ファイル名）は英語。ファイル名は `kebab-case.ts`、React の部品は `PascalCase.tsx`
- 業務の言葉と名前の対応はこの表に合わせる。区分値の値は business-data.md・domain-model.md 6. のコードをそのまま使う

| 業務の言葉 | コードでの名前 |
| --- | --- |
| 出来事 | `GitHubEvent`（変数は `event`。DOM の `Event` と紛れるときは `githubEvent`） |
| 出来事の種類 | `EventType` |
| 自分待ちの理由 | `WaitingReason` |
| PR の一覧（の行） | `PullRequestItem`、一覧は `prList` |
| 取り込み | `ingest` |
| **デスクトップ通知**（本アプリが OS に出すもの） | `desktopNotification` |
| **GitHub の通知**（通知 API のスレッド） | `githubNotification`・`thread` |
| 期間 | `prPeriodDays` |
| 出来事の一覧の日数 | `eventDays` |
| 利用者 | `viewer` |

- **`notification` を単独で名前に使わない**。どちらの通知か分からなくなるため（AGENTS.md の「通知と単独で書かない」と同じ）。ESLint で止める。対象はコードの識別子で、引用符の要る名前（IPC のチャンネル名など契約の文字列）と、外の部品から import する名前は外す（build-plan.md 8.）

---

## 4. 書き方

- **失敗の扱い**: 想定内の失敗（GitHub の 401・利用制限・つながらないなど）は例外にせず、分類した値で返す（component-backend.md 6.3、ipc-contract.md 4.）。想定外の例外は、受け口（IPC の受け口・取り込みの1回分）で受けてログに書き、`internal`・`github_error` にする。**`catch` して何もしない書き方をしない**
- **時刻**: 保存と受け渡しは UTC の ISO 8601 の文字列。表示するときだけ利用者の地域の時刻にする
- **画面の文言**: 部品に日本語・英語を直接書かない。`i18n/` のキーを使う（F-26）。区分値の表示名も `i18n/` に置く。CI の結果と GitHub から取った文字は訳さない
- **GitHub から取った文字**: 文字としてだけ扱う（security-rules.md S-05）
- **値の検査**: 外から来る値（GitHub の応答・保存したファイル・IPC の引数）は、使う前に zod で検査する。型の主張（`as`）でごまかさない。`as` は ESLint で止める（`as const` は通る）。型の仕組みの都合でどうしても要るときは、`// eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- 理由` を付ける
- **ESLint の例外**: 決まりを1か所だけ外すときは、無効にする決まりの名前と、`--` の後に理由を書く（テストで確かめる）。理由は技術者が PR で見る。要らなくなった無効化のコメントは ESLint が落とす
- **設定の既定値**: `src/shared/` の1か所に置く（期間 7日、出来事の一覧の日数 7日など）。あちこちに数字を書かない
- **数値の決まり**: 間隔（60秒）・しきい値（残り500）・同時の本数（4本）・重なり（5分）・デスクトップ通知の10分などは、`src/main/core/constants.ts` の1か所にまとめ、根拠（Q-01 など）をコメントに書く（⑬ B3。core はどの部品からも import できるため）

---

## 5. コメント・コミット

- コメントは日本語で、**なぜそうするか**を書く（何をしているかはコードで分かるようにする）。根拠のある決まりには、文書の番号（`domain-model.md 4.1 M-4` など）を添える
- コミットのメッセージは日本語。1つのコミットに1つの目的
- 作業はブランチで行う。**コミット・push・PR の作成は、技術者に頼まれたときだけ**行う。`main` には、CI が通り、技術者が 10. の観点で見た PR だけを入れる（DR-14）

---

## 6. 文書の追従

- コードや設定を変えたら、関係する設計書・README・AGENTS.md・CLAUDE.md を直す必要があるかを確かめ、要るなら同じ作業の中で直す
- 作業を終えたと報告するときは、直した文書を挙げるか、直す必要が無い理由を1行で書く

---

## 7. React

- 部品は1ファイルに1つ。Feature の部品は、表示と、絞り込みなどの処理（純粋な関数）を分ける（test-conventions.md）
- 状態はメインから届くものを書き換えない（component-frontend.md 4.）
- 色・余白・書体の値を直接書かない。design-system.md の CSS の変数だけを使う
- `useEffect` で IPC の知らせを受けるときは、必ず受け取りをやめる関数を返す

---

## 8. やらないこと

- 書き込みをする GitHub の API を呼ばない（N-06）
- 画面から Node.js の機能・`ipcRenderer` を使わない（ADR-007）
- 設計書に無い IPC のチャンネル・GitHub の API・区分値を作らない
- 設計書の「未定」を推測で埋めない。技術者に聞く

---

## 9. 機械で強制するもの（⑬ で設定し、⑭ S1 の後に広げた）

| 項目 | 道具 |
| --- | --- |
| 書式 | Prettier（セミコロンなし・一重引用符・1行100文字。`.prettierrc.json`。⑬ B0 で AI が決めた）。文書（`docs/`・`*.md`）は整えない |
| 型 | TypeScript（`strict`、`noUncheckedIndexedAccess`） |
| 推奨の書き方 | ESLint（typescript-eslint の型を使う推奨設定、react-hooks） |
| `src/main/core/` から `electron`・`node:*`・他の `src/main/` のフォルダを import しない | ESLint `no-restricted-imports` |
| `src/main/core/` で時計（`Date.now()`・引数なしの `new Date()`）・乱数・`process`・タイマーを使わない（2.） | ESLint `no-restricted-syntax`・`no-restricted-globals` |
| `src/renderer/` から `electron`・`node:*` を import しない | ESLint `no-restricted-imports` |
| 画面の Feature どうしの import をしない | ESLint `no-restricted-imports` |
| どのフォルダがどこを import してよいか（2.）・循環した import をしない・読み先の見つからない import をしない | 構造の検査（dependency-cruiser。`.dependency-cruiser.cjs`、`npm run check:structure`）。Java の ArchUnit にあたる。決まりが効いていることはテスト（`test/config/structure-rules.test.ts`）で確かめる |
| GitHub から取った文字を HTML として扱わない（`dangerouslySetInnerHTML`・`innerHTML`・`insertAdjacentHTML` など） | ESLint `react/no-danger`・`no-restricted-syntax` |
| `console` を使わない（ログの仕組みを使う） | ESLint `no-console` |
| `shell.openExternal` を `src/main/app/external.ts` 以外で呼ばない | ESLint `no-restricted-syntax` |
| `fetch` を `src/main/github/` 以外で使わない | ESLint `no-restricted-globals`（DR-13） |
| 識別子は英語（3.） | ESLint `id-match` |
| `notification` を単独で名前に使わない（3.） | ESLint `@typescript-eslint/naming-convention` |
| ファイル名・フォルダ名の形（3.） | テスト（`test/config/coding-rules.test.ts`。git が見ているファイルだけ。`.gitignore` で外したもの（`.DS_Store` など）は見ない） |
| 型の主張（`as`）・`!` を使わない（4.） | ESLint `@typescript-eslint/consistent-type-assertions`・`no-non-null-assertion` |
| ESLint の例外には決まりの名前と理由を書く（4.）。要らなくなった例外を残さない | テスト（`coding-rules.test.ts`）、ESLint の `reportUnusedDisableDirectives` |
| 画面の文言を部品に直接書かない（4.）。`src/renderer/i18n/` とテストは除く | ESLint `react/jsx-no-literals`、`no-restricted-syntax`（日本語の文字列。開発者向けの例外のメッセージは除く） |
| 部品は関数で書き、1ファイルに1つ（1.・7.） | ESLint `no-restricted-syntax`・`react/no-multi-comp` |
| 色・大きさの値を直接書かない（7.）。`style` で直接書かない | テスト（`coding-rules.test.ts`。CSS の色と px・rem・em。罫線とフォーカスの輪の 1px・2px は通す）、ESLint `react/forbid-dom-props`・`forbid-component-props` |
| client secret をコードに置かない（security-rules.md S-16） | テスト（`coding-rules.test.ts`） |
| npm の部品は build-plan.md 10. の表にあるものだけ（1.） | テスト（`test/config/dependencies.test.ts`）。表を直さずに部品を足すと落ちる |
| GitHub Actions の権限・Action の SHA 固定・秘密の値・`pull_request_target`（security-rules.md S-12） | テスト（`test/config/workflows.test.ts`） |
| 配布物の設定: アプリの識別子を変えない・Mac は ad-hoc 署名で Hardened Runtime を入れる・許可（entitlements）を足さない・Windows は利用者ごとに入れる・下書きの Release に置く（security-rules.md S-18、build-and-release.md 2.） | テスト（`test/config/electron-builder.test.ts`。⑭ S7a で 10. から移した） |
| 配布物のビルドに、テスト用のビルドのコード（E2E の向け先・保存先・キーチェーンを変えるもの）が入っていない（test-conventions.md 4.5） | CI（`ci.yml` の check。`out/main/index.js` を調べる。⑭ S7b） |
| IPC の依頼の全チャンネルに受け口がある（ipc-contract.md 5.） | 型（`src/main/ipc/handlers.ts` の `InvokeHandlers` が全チャンネルを求める。⑮ IR-29） |
| デスクトップ通知（メイン）と画面の i18n で、種類・レビューの結果の言葉がそろっている | テスト（`test/contract/desktop-notification-labels.test.ts`。⑮ IR-30） |
| 上の ESLint の決まりが効いていること | テスト（`test/config/lint-rules.test.ts`。架空のコードで確かめる） |
| 書式が Prettier のとおり（`docs/`・`*.md` は除く） | CI（`npm run format:check`。⑬ B0 から） |
| GitHub に書き込む呼び出しが無い（REST は GET だけ、GraphQL に `mutation` が無い。`fetch` を呼ぶのは `github/client.ts` だけで、POST は GraphQL のために `client.ts` だけに許す） | テスト（`test/config/github-read-only.test.ts`。security-rules.md S-07。⑭ S2 から） |
| 契約・判定（`src/shared/`・`src/main/core/`）を変えるときは、文書か変更要求を同じ PR で直す | CI（`scripts/check-contract-docs.ts`。build-plan.md 6.3。⑬ の凍結で足した） |
| 決まり（検査の設定・テスト）を変えたら、PR の本文で申告する | CI（`scripts/check-guard-changes.ts`。build-plan.md 6.3） |
| 公開前の見直しの #3（トークンの形）・#4（コミットのメールアドレス）（security-rules.md 2.） | CI（`ci.yml` の check で `npm run check:publish`。#2 の禁止語は語のリストが手元にしか無いので、リリースの前に手元で行う） |
| 版の PR に Release の説明（`docs/build/release-notes/<版>.md`）がある・共通の雛形に F-30 の節がある（build-and-release.md 5.） | テスト（`test/config/release-notes.test.ts`） |
| 凍結した契約・判定・トークン、検査の設定・テストを AI が書き換えるときは、技術者に確認が出る | Claude Code の `.claude/settings.json` の `permissions.ask`（build-plan.md 6.3） |

- 決まりを変える（緩める・強める・例外を足す）ときは、技術者に聞く。変えたら PR の本文の「決まり（検査）を変えた」に印を付け、理由を書く

---

## 10. PR のコードレビューで見るもの（機械に載せないもの）

AI が作った変更は PR にし、技術者が次の観点で見てから `main` に入れる（DR-14）。PR の説明の雛形（`.github/pull_request_template.md`）に、この表をチェックリストとして置く。**機械で確かめられるものは 9. に移し、ここには残さない**（⑭ S1 の後に、色・文言・名前・HTML・Actions の権限を 9. に移した。⑭ S7a で Hardened Runtime・許可を移した）。

| 観点 | 根拠 | 機械に移せない理由 |
| --- | --- | --- |
| 決まり（検査）の変更と、例外（`eslint-disable`）の理由が妥当 | 9. | 理由が妥当かは判断 |
| GitHub に書き込む呼び出し・トークンの露出が無い | security-rules.md S-01・S-02 | 書き込みは S2 からテストで確かめる（S-07）。トークンがどこへ流れるかは読んで確かめる |
| `src/main/store/` の変更で、出来事と取り込みの記録を同じ書き込みで保存している | domain-model.md 7. I-5 | テスト（`events-store.test.ts`）はあるが、テストを弱めていないかは読んで確かめる |
| 文書の追従ができている（直した文書が PR の説明にあり、中身が合っている） | 6. | 直したかどうかは一部 CI で見られる（契約・判定）が、中身が合っているかは判断 |
