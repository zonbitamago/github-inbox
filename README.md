<p align="center">
  <img src="build/icon.png" alt="" width="128" height="128">
</p>

<h1 align="center">github-inbox</h1>

<p align="center">
  自分に関わる GitHub の出来事に数分以内に気づき、自分待ちの PR を1つの一覧でつかむためのデスクトップアプリ（Mac・Windows）
</p>

<p align="center">
  <a href="https://github.com/zonbitamago/github-inbox/releases/latest">ダウンロード</a> ·
  <a href="#使い始める">使い始める</a> ·
  <a href="#安全のために">安全のために</a> ·
  <a href="#開発する">開発する</a>
</p>

> **English summary**
> github-inbox is a desktop app for macOS and Windows that watches your GitHub notifications and shows the events that involve you — review requests, reviews, comments, CI results, mentions, and assignments — with a desktop notification within a few minutes. It also lists the pull requests you are involved in and labels the ones that are waiting for you. It only reads from GitHub (it never marks anything as read, comments, or approves), talks to nothing but `api.github.com`, and keeps your classic personal access token encrypted with the OS secure storage (Keychain on macOS, DPAPI on Windows). Download the DMG or the installer from [Releases](https://github.com/zonbitamago/github-inbox/releases/latest). The app is not code-signed, so the OS shows a warning the first time you open it. The UI is available in Japanese and English.

![出来事の一覧](docs/images/events.png)

## できること

- **自分に関わる出来事を受け取る**: レビュー依頼・レビュー（承認・修正依頼・コメントのみ）・コメント・CI の結果・メンション（所属チームへのメンションを含む）・アサイン・参加中の PR への発言。bot の発言も受け取る
- **デスクトップ通知で知らせる**: 立ち上げている間に届いた出来事ごとに、デスクトップ通知を出す。クリックすると本アプリが前に出て、その出来事を強調する。種類ごと・bot の発言だけを、オン／オフできる
- **閉じていた間の出来事も一覧に出す**: 次に立ち上げたときに取り戻す（このときはデスクトップ通知を出さない）
- **出来事の一覧**: 文字で探す、種類・リポジトリで絞り込む、選ぶと GitHub の該当ページを開く
- **PR の一覧**: 期間（既定7日）の間に更新された、自分が関わった PR を1つの一覧に出す。自分待ちの PR には理由のラベルを付ける（レビュー依頼に未対応・修正依頼あり・CI 失敗・承認済み（マージ待ち）・アサイン）。他人の開いている PR で自分が承認したものには「自分: 承認」を付ける。リロードと、出ている PR のリンクをまとめてコピーができる
- **受け取れていないことが分かる**: ネットワークが切れた・認証が切れた・GitHub の利用制限にかかったときは、画面の上に理由を出す。受け取れるようになったら消える
- **新しい版を知らせる**: 新しい版が出ると、画面の上に知らせが出る（入れ直しは各自で行う）
- **設定**: 出来事の一覧の日数・PR の一覧の期間（どちらも1〜30日）、画面の並べ方（タブ／左右に並べる）、表示言語（日本語／English）、画面の配色（OS に合わせる／ライト／ダーク）、ログインしたときに立ち上げる

| PR の一覧 | 左右に並べる（ダーク） |
| --- | --- |
| ![PR の一覧](docs/images/pull-requests.png) | ![左右に並べた画面（ダーク）](docs/images/side-by-side-dark.png) |

画面の写しは、テスト用の架空のデータで撮ったもの。

### しないこと

- GitHub に書き込まない。既読にもしない（GitHub の通知受信箱の状態は変わらない）。アプリの中でレビュー・承認・コメントはしない
- 済み・既読を覚えない（どこまで見たかは管理しない）
- 閉じている間は受け取らない。窓を閉じるとアプリは終わる（メニューバー・タスクトレイには常駐しない）
- 自動では更新しない（新しい版を知らせるだけ）
- 複数のアカウント、GitHub Enterprise Server、Linux には対応しない

## 動く環境

- macOS 13（Ventura）以降（Apple Silicon・Intel）
- Windows 10・11（64bit）
- github.com のアカウントと、classic の personal access token（PAT）

## 使い始める

### 1. 入れる

[Releases](https://github.com/zonbitamago/github-inbox/releases/latest) から、使う OS の配布物を落とします。

- **Mac**: `github-inbox-<版>-universal.dmg` を開き、github-inbox を「アプリケーション」フォルダにドラッグします
- **Windows**: `github-inbox-Setup-<版>.exe` を開きます（管理者の権限は要りません。自分のユーザーにだけ入ります）

### 2. 初めて開く（OS の警告を越える）

本アプリは署名していないため、初めて開くときに OS の警告が出ます。

- **Mac**: 「開けません」という警告で「完了」を押し、システム設定の「プライバシーとセキュリティ」で「このまま開く」を押します
- **Windows**: 「Windows によって PC が保護されました」で「詳細情報」→「実行」を押します

Mac では、アプリケーションフォルダの外（DMG の中やダウンロードフォルダ）から開くと、デスクトップ通知を出せないことがあります。そのときはアプリが移すよう勧めるので、案内に従ってください。

### 3. アプリの案内に沿って進める

初めて開くと、使い始めの案内が出ます。

1. **GitHub でサインイン**: 案内のリンクから classic PAT を作り、貼り付けます。リンクを開くと、要るスコープ（`repo`・`notifications`）を選んだ状態で GitHub の作成ページが開きます
   - `repo` は非公開リポジトリの出来事と PR を読むために要ります。GitHub 上の名前は「Full control of private repositories」ですが、本アプリは読み取りだけを行います
   - fine-grained PAT は使えません（GitHub の通知の API が対応していないため）
   - 有効期限は自分で決めてください。切れたらアプリが知らせるので、作り直してサインインし直します
2. **GitHub の通知設定を確かめる**: 本アプリは GitHub の通知から出来事を作るため、[GitHub の通知設定](https://github.com/settings/notifications)が次のようになっているか確かめます
   - 「Participating, @mentions and custom」を「on GitHub」にする
   - 「Actions」を「on GitHub」にし、「Only notify for failed workflows」をオフにする（オンだと、成功した CI の結果が届きません）
3. **試しのデスクトップ通知**: 1件出して、表示されるか確かめます

案内は、設定の画面の「困ったとき」にある「案内をもう一度」からいつでも開き直せます。

### 版を上げる

新しい版が出ると、アプリの画面の上に知らせが出ます。Releases から新しい配布物を落として入れ直してください（設定・保存した出来事・サインインは引き継がれます）。

- **Mac**: 新しい DMG から、アプリケーションフォルダの github-inbox を置き換えます。初めて開くときと同じ警告が出るので、同じように「このまま開く」を押します。開くとキーチェーンの確認が1回出ます。**「常に許可」**を押してください（アプリも事前に案内します。「許可」だと開くたびに確認が出ます）
- **Windows**: 新しいインストーラーを開きます

### キーボード

| 操作 | Mac | Windows |
| --- | --- | --- |
| PR の一覧をリロード | Cmd+R | Ctrl+R |
| 文字で探す欄に移る | Cmd+F | Ctrl+F |
| 設定を開く | Cmd+, | Ctrl+, |

## 安全のために

- **GitHub には読み取りだけ**: 送るのは読み取りの問い合わせ（REST の GET と GraphQL の query）だけです。既読にする・コメントするなどの書き込みは一度もしません。書き込みの呼び出しが無いことは、テストとコードの検査で確かめています
- **つなぐ先は `api.github.com` だけ**: サーバーはありません。各自の PC から GitHub に直接問い合わせます。画面からは外へつなげないようにしています（Content Security Policy）
- **トークンは暗号化して保存**: PAT は OS の安全な保管場所（Mac はキーチェーン、Windows は DPAPI）を使って暗号化し、平文では置きません。ログにも URL にも入れません
- **GitHub から取った文字は文字として出すだけ**: HTML としては扱いません。外で開くのは `https://github.com/` の URL だけです
- **保存するもの**: 利用者のフォルダの中だけに置きます

  | ファイル | 中身 |
  | --- | --- |
  | `settings.json` | 設定 |
  | `events.json` | 受け取った出来事（30日で消す）と、取り込みの記録 |
  | `token.bin` | 暗号化した PAT |
  | `logs/` | ログ（1日1ファイル。7日で消す。トークン・出来事の本文・PR や issue の題名は書かない。外には送らない） |

  置き場所は、Mac は `~/Library/Application Support/github-inbox/`、Windows は `%APPDATA%\github-inbox\` です

- **サインアウト**: PAT と保存した出来事を消します。GitHub 側の PAT はアプリからは取り消せないので、[PAT の設定ページ](https://github.com/settings/tokens)で取り消してください
- **やめるとき**: アプリを消し、上の置き場所のフォルダを消します。Windows は「アプリと機能」から消せます

## 困ったとき

| 起きていること | 確かめること |
| --- | --- |
| デスクトップ通知が出ない | 設定の画面の「デスクトップ通知が出ないとき」で試しに1件出す。Mac はアプリケーションフォルダに入れて開いているか、OS の通知の設定で github-inbox を許可しているか、集中モードがオフか |
| 出来事が届かない・CI の結果だけ届かない | GitHub の通知設定（[使い始める](#3-アプリの案内に沿って進める)の 2.）。GitHub が通知を作るまでに遅れがあり、本アプリは約1分ごとに問い合わせるため、数分かかることがある |
| 「GitHub の認証が切れた」と出る | PAT の期限が切れたか、取り消された。PAT を作り直し、「サインインし直す」から貼る |
| 「GitHub の利用制限にかかった」と出る | 同じアカウントのほかの道具（gh CLI など）と利用制限を分け合っている。出ている時刻に自動で再開する |
| 版を上げたら、Mac でキーチェーンの確認が何度も出る | 「常に許可」を押す |
| PR の一覧に古いレビュー依頼が出ない | PR の一覧は、期間（既定7日）の間に更新された PR だけを出す。設定で30日まで延ばせる |

## 開発する

Electron・React・TypeScript で作っています。開発とビルドは [electron-vite](https://electron-vite.org/)、配布物は [electron-builder](https://www.electron.build/) です。

### 動かす

[`.node-version`](.node-version) の Node.js（24）を使います。

```sh
npm ci
npm run dev        # 開発用に立ち上げる（画面の変更はすぐ反映される）
```

開発用に立ち上げたアプリも、配布物と同じ保存先（[安全のために](#安全のために)の置き場所）を使います。配布物を立ち上げたままだと、二重に立ち上げないため開発用のほうがすぐ終わります。

### 検査とテスト

CI（GitHub Actions）では、PR と `main` への push のたびに次を動かします（ほかに `npm audit` と、配布物にテスト用のコードが入っていないこと、公開前の見直しのうちトークンの形とコミットのメールアドレス（`npm run check:publish`）も見る）。

| コマンド | 何を見るか |
| --- | --- |
| `npm run lint` | ESLint（書き方の決まり。コードの規約の多くもここで止める） |
| `npm run check:structure` | どのフォルダがどこを読んでよいか・循環した読み込み（dependency-cruiser） |
| `npm run format:check` | 書式（Prettier） |
| `npm run typecheck` | 型（TypeScript の strict） |
| `npm run test:coverage` | 単体・結合・契約のテスト（Vitest）とカバレッジ |
| `npm run build` | 配布物のビルド |
| `npm run test:e2e` | E2E（Playwright。macOS）。テスト用のビルドを、記録した応答で答える模擬の GitHub に向けて立ち上げる |

GitHub の応答のテストは、実際の応答を記録して架空の名前に置き換えたもの（[`test/fixtures/github/`](test/fixtures/github/README.md)）を使います。本物のトークンや実データはテストに入れません。

### 画面の写しを撮り直す

README の画面の写し（`docs/images/`）は、E2E と同じ模擬の GitHub で撮ります。

```sh
npm run build:e2e
README_SCREENSHOTS=1 npx playwright test -c test/e2e/playwright.config.ts readme-screenshots
```

### 配布物を作る

`v1.2.3` の形のタグを push すると、[`release.yml`](.github/workflows/release.yml) が Mac 用（DMG。universal）と Windows 用（インストーラー）を作り、下書きの Release に置きます。タグと `package.json` の版が合わなければ止まります。下書きの説明は、版を上げる PR に入れた [`docs/build/release-notes/`](docs/build/release-notes/) のファイル（その版で変わったことと、共通の雛形）から作ります。手順は [build-and-release.md](docs/design/conventions/build-and-release.md) 4.。

### フォルダ

| フォルダ | 役割 |
| --- | --- |
| `src/main/` | メインプロセス。`core/`（出来事の分解・種類・自分待ちの理由などの判定。I/O を持たない）、`github/`（GitHub につなぐ唯一の場所）、`ingest/`（取り込み）、`pr-list/`、`store/`（保存）、`auth/`（トークンを扱う唯一の場所）、`notify/`（デスクトップ通知）、`ipc/`、`app/`、`log/` |
| `src/preload/` | 画面に公開する口（`window.githubInbox`） |
| `src/renderer/` | 画面（React）。`pages/`・`features/`・`ui/`・`i18n/`・`styles/`（デザイントークン） |
| `src/shared/` | 画面とメインの契約（型・区分値・IPC のチャンネル。zod のスキーマ） |
| `test/` | `integration/`（結合）、`contract/`（文書とコードの突き合わせ）、`config/`（検査の設定が効いていること）、`e2e/`、`fixtures/`（記録した応答）、`support/` |
| `docs/` | 要件・設計・構築の文書 |
| `build/` | アプリのアイコン |

### 文書と進め方

要件定義から設計・実装まで、AI エージェントと分担して進める手順（AI駆動開発フレーム）に沿って作っています。開発は1人の技術者と AI 1体で、AI が実装の多くを担い、技術者が判断と確認をします。

- **[AGENTS.md](AGENTS.md)**: AI エージェントに守らせるルールと、プロジェクトの現在地・文書の地図。人が読んでも、最初の入口になります
- [docs/requirements/](docs/requirements/): 何のために作るか（`intent.md`）、やること（`requirements.md`）、受け入れの条件（`acceptance.md`）、決めたことと理由（`decisions.md`）
- [docs/design/](docs/design/): 構成・技術の判断（`adr/`）・品質・部品・契約（`api-contract/`）・規約（`conventions/`）
- [docs/build/](docs/build/): 作る順番（`build-plan.md`）、設計を変えた記録（`change-requests/`）、手動のチェックリスト、統合の確かめ（`review/`）

契約（`src/shared/`・`src/main/core/`・`docs/design/api-contract/` など）は凍結してあり、変えるときは変更要求を先に書きます。検査の設定を変えるときは PR で申告します。詳しくは AGENTS.md の「行動ルール」。

## ライセンス

[MIT](LICENSE)
