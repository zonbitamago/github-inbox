# メインプロセスの部品（component-backend.md）

- 作成: 2026-11-26（⑩.2 バックエンドコンポーネント設計）
- 入力: [container-overview.md](../architecture/container-overview.md)、[domain-model.md](domain-model.md)、[non-functional.md](../quality/non-functional.md)、[test-strategy.md](../quality/test-strategy.md)、ADR-004・006・007・009・010・011
- 状態: 技術者が確認済み（2026-11-26）。部品の分け方（機能ごと＋判定は純粋な関数）は技術者が決めた（ADR-011）。「AI案」と書いた項目も技術者がこの内容で確認した
- 更新: 2026-11-26 ⑫ の設計レビューを反映（DR-02・05・06・07・10・19）
- 更新: 2026-11-27 デバイスフローをやめ、`github/device-flow-client.ts`・`auth/device-flow.ts` を外した（CR-007）
- 更新: 2026-11-27 ⑭ S2 で `auth/auth-service.ts` を足した。キーチェーンの確かめを S7 に回した
- 更新: 2026-11-27 ⑭ S3a で `core/select-threads.ts` を足した（CR-010）。取り込みの失敗の分け方と、認証から取り込みへの引き継ぎを書いた
- 更新: 2026-11-27 ⑭ S4 で `notify/` の中身と、デスクトップ通知の文言・クリック・失敗・OS の通知の設定を開く先を書いた。Mac で OS の設定でオフにしても `failed` が出ないことを書いた（CR-011）
- 更新: 2026-11-27 ⑭ S5 で、PR の一覧を取るときの細部（サインイン・サインアウトとの関係、失敗、続きのページ、ログ）を 5.3 に書いた
- 更新: 2026-12-04 ⑮ で、PR の一覧の検索を4本にし、自分の承認を付けることにした（CR-022・D-042）
- 更新: 2026-11-27 ⑭ S6a で、設定を変えたときの効き目（`app/settings-change.ts`）、自動起動、コピー、開発中のメニューを 8. に書いた
- 更新: 2026-11-27 画面の配色の設定を、立ち上げ（5.1）と設定の変更（8.）に書いた（CR-012・D-034）
- 更新: 2026-11-27 設定の知らない項目は、壊れたものとせず捨てて読むことにした（7.。CR-013・D-035）
- 更新: 2026-11-30 ⑭ S7a で、キーチェーンの確認が出る時点と勧めるボタンを確かめた結果を 11. に書いた（CR-014・D-037）
- 更新: 2026-11-30 ⑭ S7b で、テスト用のビルドだけの部品（`app/test-build.ts`・`github/redirect.ts`）を 3. に足した
- 更新: 2026-11-30 ⑮ の統合レビュー（integration-review.md）で、6.3 にリポジトリに限らない問い合わせの 403・404 と立ち上げのときの数え方を、7. に削除の間隔（1時間。CR-016）・書く回数・書く前の検査を書いた
- 更新: 2026-11-27 ⑭ S6b で、新しい版を確かめる時（サインインした後と24時間ごと）を 5.1 に、試しのデスクトップ通知を 5.4 に、アプリケーションフォルダへの移動を 8.・11. に書いた

本アプリにサーバーは無い。この文書の「バックエンド」は、Electron のメインプロセス（GitHub・トークン・保存・OS を扱う側。ADR-007）を指す。

---

## 1. 方針

- **機能ごとのフォルダ**に分ける（取り込み・PR の一覧・デスクトップ通知・認証・保存・アプリ）。1つの機能を直すときに触るフォルダを少なくする（ADR-011）
- **判定は `core` に集める**。出来事への分解・種類の判定・自分待ちの理由・デスクトップ通知を出すか・URL の検査は、ネットワークもファイルも時計も触らない純粋な関数にする。単体テストを厚くする（test-strategy.md 1.）
- **外とつながる所だけ差し替えられるようにする**（依存の向きを逆にするのはここだけ）: 時計・GitHub への HTTP・ファイル・OS のデスクトップ通知・safeStorage。テストでは偽物を渡す
- 部品どうしの組み立ては、メインプロセスの入口（`main/index.ts`）で1か所だけ行う。部品を探して取り出す仕組み（DI コンテナなど）は入れない

---

## 2. Component 図

```mermaid
flowchart TB
  subgraph Renderer["画面（レンダラー）"]
    UI["React の画面"]
  end
  PRE["preload<br/>contextBridge"]

  subgraph Main["メインプロセス"]
    IPC["ipc<br/>受け口と入力の検査（zod）"]
    APPM["app<br/>窓・自動起動・アプリケーションフォルダ・版の確認"]
    ING["ingest<br/>問い合わせの予定・取り戻し"]
    PRL["pr-list<br/>PR の一覧"]
    NOT["notify<br/>デスクトップ通知と失敗の検知"]
    AUTH["auth<br/>PAT・トークンの保管"]
    GH["github<br/>REST・GraphQL・利用制限の管理"]
    CORE["core（純粋な関数）<br/>分解・種類・自分待ちの理由<br/>デスクトップ通知の要否・URL の検査"]
    STORE["store<br/>events.json・settings.json"]
    LOG["log<br/>ログ（7日）"]
  end

  subgraph OS["OS・外部"]
    GHAPI["GitHub API"]
    FS[("ユーザーフォルダ")]
    OSN["OS の通知"]
    KC["キーチェーン／DPAPI"]
  end

  UI <--> PRE <--> IPC
  IPC --> ING & PRL & AUTH & STORE & APPM & NOT
  ING --> GH & CORE & STORE & NOT
  PRL --> GH & CORE
  NOT --> CORE
  AUTH --> GH
  AUTH --> KC
  GH --> GHAPI
  STORE --> FS
  NOT --> OSN
  ING & PRL & GH & NOT & AUTH & APPM --> LOG
```

- `core` はどの部品にも頼らない。`shared`（共有の型）だけを使う
- `github` だけが GitHub API につなぐ。トークンは `auth` から関数で受け取り、`github` の外には出さない（I-7）

---

## 3. フォルダ構成

```text
src/
  shared/                 共有の型・区分値・IPC の契約（画面とメインの両方が使う）← barrier
    domain.ts             domain-model.md 2.・6.
    ipc-contract.ts       ipc-contract.md（zod のスキーマと型）
  main/
    index.ts              組み立て（部品を作ってつなぐ）と立ち上げの順番
    core/                 純粋な関数 ← barrier
      expand-thread.ts      スレッド → 出来事（domain-model 4.1）
      expand-workflow-runs.ts  ci_activity のスレッドのワークフロー実行 → CI の出来事（github-api.md 4.。⑬ B3）
      participation.ts      参加中の判定（4.2）
      waiting-reasons.ts    自分待ちの理由（4.3）
      should-notify.ts      デスクトップ通知を出すか（4.4）
      url-guard.ts          URL の検査（I-8）
      mention.ts            @ユーザー名の照合
      select-threads.ts     分解するスレッドの選び方（domain-model 4.1）と取り込みの範囲（5.）（⑭ S3a。CR-010）
      github-shapes.ts      判定の材料になる GitHub の応答の形（使う項目だけ。github/ が zod で検査して渡す。⑬ B3）
      constants.ts          メインプロセスの数値の決まり（coding-standards.md 4.。core に置くのは、どの部品からも import できるため。⑬ B3）
    github/
      client.ts             HTTP の共通部分（ヘッダー、タイムアウト、エラーの分類）
      rate-budget.ts        利用制限の残りと同時に投げる本数の管理（6.）
      notifications.ts      GitHub の通知 API（REST）
      timeline.ts           出来事への分解の材料（GraphQL）
      workflow-runs.ts      CI の結果（REST）
      pr-search.ts          PR の一覧の検索（GraphQL）
      viewer.ts             利用者・所属チーム
      releases.ts           新しい版の確認（F-31）
      redirect.ts           テスト用のビルドだけ、問い合わせを E2E の模擬の GitHub に向け直す（test-conventions.md 4.5。⑭ S7b）
    ingest/
      scheduler.ts          問い合わせの予定（偽の時計で試せる）
      ingest-service.ts     取り込みの1回分（通知 → 分解 → 保存 → デスクトップ通知）
      ingest-status.ts      受け取りの状態（IngestState）の移り変わり
    pr-list/
      pr-list-service.ts    検索4本を並べて投げ、自分待ちの理由と自分の承認を付ける
    notify/
      notifier.ts           デスクトップ通知を出すか（core の判定）、クリック・失敗の受け取り（⑭ S4）
      desktop-notification-text.ts  デスクトップ通知の文言（日本語・英語。⑭ S4）
      electron-desktop-notification.ts  Electron の Notification を notifier の使う形に包む（⑭ S4）
    auth/
      pat.ts                PAT の確認
      auth-service.ts       立ち上げ時のトークンの読み出し・キーチェーンの案内・PAT の受け付け・サインアウトの流れ。状態は組み立てを通して app に知らせる（⑭ S2）。GET /user で確かめたら、組み立てを通して ingest に引き継ぐ（取り込みで 401 を受けたら `expire` で戻ってくる。⑭ S3a）
      token-store.ts        safeStorage（非同期版の関数）で暗号化して保存
    store/
      json-file.ts          一時ファイルに書いて置き換える、読み込み時の検査、壊れたときの退避
      events-store.ts       出来事と取り込みの記録（30日で消す）
      settings-store.ts     設定（既定値を補う）
    app/
      window.ts             窓を1つだけ作る・メニュー（配布物では再読み込みと開発者ツールを外す）。閉じたら終了と二重の立ち上げの防止は index.ts（F-24）
      app-state.ts          画面に渡す状態（AppState）を組み立て、変わったら state:changed を送る（⑭ S1）
      login-item.ts         自動起動（F-25）
      applications-folder.ts  アプリケーションフォルダへの移動（F-36 (1)、Mac）
      update-check.ts       新しい版の確認（F-31）
      external.ts           ブラウザで開く・クリップボード（URL の検査を通す）
      test-build.ts         テスト用のビルド（`electron-vite build --mode e2e`）の設定を環境変数から読む（保存先・模擬の GitHub の向け先。test-conventions.md 4.5。⑭ S7b）
    ipc/
      handlers.ts           ipc-contract.md の受け口。送り主の確認と、入力を zod で検査してから各部品へ。画面への知らせ（契約に合わないものは送らない）
    log/
      logger.ts             ログ（Q-15）
  preload/
    index.ts              contextBridge で `window.githubInbox` を公開
  renderer/               component-frontend.md
```

### 3.1 読んでよい向き（⑭ S1 の後に足した。AI案を技術者が確かめる）

フォルダが import してよい先。ここに無い向きは CI の構造の検査（dependency-cruiser。`.dependency-cruiser.cjs`）が止める。**新しいフォルダや向きが要るときは、先にこの表を直す**（coding-standards.md 2.）。同じフォルダの中と `src/shared/` は、どこからでも読んでよい。npm の部品・Node.js・Electron を読んでよいかは ESLint で見る（coding-standards.md 9.）。

| フォルダ | 読んでよい先 | 理由 |
| --- | --- | --- |
| `src/shared/` | （`src/shared/` の中だけ） | 画面とメインの両方が読む契約 |
| `src/preload/` | `src/shared/` | 画面に出すのは契約の2つの関数だけ（ADR-007） |
| `main/index.ts` | `main/` の下の、この表にあるフォルダ | 部品を作ってつなぐ組み立て |
| `main/core/` | （無し） | I/O を持たない判定（ADR-011） |
| `main/log/` | `core/` | 数の決まり（7日など）を読む |
| `main/store/` | `core/`、`log/` | |
| `main/github/` | `core/`、`log/` | GitHub につなぐ一番下の層。トークンは `auth/` を読まず、組み立てから受け取る（4.） |
| `main/auth/` | `github/`、`store/`、`core/`、`log/` | トークンを扱う唯一の場所。**`auth/` を読めるのは組み立てだけ**なので、トークンが外に出る道を構造で塞ぐ |
| `main/notify/` | `core/`、`log/` | |
| `main/ingest/` | `github/`、`store/`、`notify/`、`core/`、`log/` | 取り込みの1回分（問い合わせ → 分解 → 保存 → デスクトップ通知） |
| `main/pr-list/` | `github/`、`core/`、`log/` | |
| `main/app/` | `github/`、`core/`、`log/` | 新しい版の確認（`github/releases.ts`）と URL の検査（`core/url-guard.ts`） |
| `main/ipc/` | `log/` | 受け口は契約だけを見る。各部品とは組み立てがつなぐ |

- 画面（`src/renderer/`）とメイン（`src/main/`）・preload は、お互いを読まない（component-frontend.md 7.）
- 循環した import をしない。読み先の見つからない import をしない
- テスト（`*.test.ts`）は対象の外にする（テストの読み先は ESLint で見る）

---

## 4. 部品ごとの役割

| 部品 | 役割 | 主な入力 → 出力 | 要件 |
| --- | --- | --- | --- |
| core | 判定（domain-model.md 4.）と URL の検査 | GitHub の応答を整えたもの → 出来事・自分待ちの理由・真偽 | F-01〜F-06・F-14・Q-08・Q-11 |
| github | GitHub への問い合わせ。応答のヘッダーから利用制限の残りを読み、`rate-budget` に渡す。エラーを分類する（6.3） | 問い合わせ → 型付きの応答か分類したエラー | N-04・Q-04 |
| ingest | 60秒ごと（`X-Poll-Interval` がより長ければそれ）に GitHub の通知を問い合わせ、変わったスレッドを分解し、保存し、デスクトップ通知を頼む。立ち上げ時は取り戻し（`catchup`）を行う。受け取りの状態を画面に知らせる | 時計・設定 → 保存・画面への知らせ | F-01〜F-07・N-01・N-07・N-08・Q-01・Q-03・Q-06 |
| pr-list | PR の一覧を取る。検索4本を並べて投げ、まとめて自分待ちの理由と自分の承認を付ける（github-api.md 5.） | 期間 → `PullRequestItem[]` | F-14〜F-18・F-20・Q-02 |
| notify | デスクトップ通知を出す。クリックされたら窓を前に出し、その出来事を画面に知らせる。`failed` を受けたら理由を判定して画面に知らせる | 出来事 → OS の通知、画面への知らせ | F-07・F-08・N-09・Q-07 |
| auth | PAT（デバイスフローは CR-007 でやめた）。トークンを暗号化して保存し、読み出す。版が変わったときはキーチェーンの確認の前に案内を出させる（auth-flow.md 4.） | 利用者の操作 → トークン（`github` にだけ渡す） | F-27・F-28・F-36 (2)(5)・N-05 |
| store | `events.json`・`settings.json` の読み書き（ADR-009）。7. | 出来事・記録・設定 ⇄ ファイル | F-06・N-10・Q-09 |
| app | 窓、自動起動、アプリケーションフォルダへの移動、新しい版の確認、ブラウザで開く、クリップボード | 利用者の操作 → OS | F-08・F-12・F-17・F-23〜F-25・F-31・F-34・F-36 (1)(3) |
| ipc | 画面からの依頼を受け、入力を検査して各部品に渡す。各部品からの知らせを画面に送る | ipc-contract.md | ADR-007 |
| log | 問い合わせの結果・エラー・利用制限の残り・デスクトップ通知を出した記録（出来事の id・種類・発生の時刻・出した時刻。S1 の確かめに使う）と失敗を書く。トークン・出来事の本文・PR や issue のタイトルは書かない。7日で消す | — | Q-15 |

---

## 5. 主な流れ

### 5.1 立ち上げ

```mermaid
sequenceDiagram
  participant A as app
  participant S as store
  participant W as 画面
  participant AU as auth
  participant G as github
  participant I as ingest
  participant P as pr-list

  A->>A: 二重に立ち上げていないか（2つめは既存の窓を前に出して終わる）
  A->>S: settings.json を読む（無い・壊れていれば既定値）
  A->>A: 画面の配色を nativeTheme.themeSource に入れる（窓を開く前。開いた直後に配色が変わらないように。CR-012）
  A->>W: 窓を開く
  W->>A: 状態を聞く（Mac でアプリケーションフォルダの外なら案内 (1)）
  alt トークンがある（前に認証した）
    I->>S: events.json を読む。30日より古いものを消す
    I->>W: 保存済みの出来事を出す（ネットワークを待たない。3秒以内。Q-03）
    alt Mac で版が変わった（lastLaunchedVersion と違う）
      W->>W: キーチェーンの確認の案内を出す（F-36 (5)）
      W->>AU: 利用者が「続ける」を押す
    end
    AU->>AU: トークンを復号（ここでキーチェーンの確認が出る）
    A->>S: lastLaunchedVersion を今の版にする
    AU->>G: GET /user（利用者のユーザー名）
    alt つながらない
      I->>W: 6.1 の間隔で GET /user からやり直す。続けて2回つながらなければ受け取りの状態を offline にする（6.3。保存済みの出来事は出したまま）
    else 401
      AU->>W: 受け取りの状態を auth_failed にする（auth-flow.md 5.）
    else 成功
      par 取り戻し
        I->>G: 前回からの分を取り、分解して保存（catchup。デスクトップ通知は出さない）
        I->>W: 取り込み中 → 出来事を足す
      and PR の一覧
        P->>G: 検索4本（github-api.md 5.）
        P->>W: PR の一覧
      end
      I->>I: 定期の取り込みを始める（live）
    end
  else トークンが無い
    W->>W: 使い始めの案内（F-36）
  end
  A->>G: 新しい版の確認（F-31。立ち上げ時と24時間ごと。⑭ S6b: サインインした後に）
```

- 保存済みの出来事は、トークンの復号や GitHub への問い合わせを待たずに出す（Q-03、ADR-006）。利用者のユーザー名（自分の操作を除く判定 M-0 に使う）は GitHub に聞くまで分からないが、分解はつながってからしか行わないため困らない（DR-05）
- 新しい版の確認（`app/update-check.ts`・`github/releases.ts`。⑭ S6b）は、サインインしたとき（立ち上げ直後の確かめを含む）に行い、その後は24時間ごと。GitHub への問い合わせはトークンが要るため、サインインしていない間は確かめない（2026-11-27 技術者が決めた）。サインアウト・認証が切れたら次の確認を取り消し、知らせた新しい版は残す。今の版（`package.json` の version）より新しい `v1.2.3` の版があれば、版と Releases のページ（`https://github.com/` のものだけ）を `AppState.update` で画面に知らせる。版がまだ無い（404）・同じか古い版なら知らせを消し、失敗したらログに書いて次の回を待つ

### 5.2 定期の取り込み（1回分）

1. `scheduler` が時刻を知らせる（間隔は 6.1）
2. `github/notifications` で `GET /notifications?all=true&since=…`（`If-None-Match` に前回の `ETag`。CR-003）。304 なら終わり
3. 理由で分解するスレッドを選び（domain-model 4.1）、スレッドの更新時刻が取り込みの記録より新しいものだけを残す（`core/select-threads`。CR-010）
4. PR・issue のスレッドは `github/timeline` でまとめて取る（1回に20スレッドまで。since の順に並べ、まとめた中で一番古い since を使う。github-api.md 3.、CR-009。PR のレビューは `reviews` の一覧から。CR-002）。CI のスレッドは `github/workflow-runs` で取り、`core/expand-workflow-runs` で出来事にする
5. `core/expand-thread` で出来事にする。M-9 に当たったスレッド（`needsMentionFallback`）は、`subject.latest_comment_url` を読んで `core/expand-thread` の `mentionFallbackEvent`に渡す（CR-004）
6. `store/events-store` に出来事と取り込みの記録を**同じ書き込みで**保存する（I-5）
7. 保存できた出来事のうち、`core/should-notify` が真のものを `notify` に渡す
8. 画面に新しい出来事を知らせる。受け取りの状態を `ok` にする

- 1つのスレッドの分解に失敗したら、そのスレッドの取り込みの記録は進めず、次の回にやり直す。**同じスレッドが続けて3回失敗したら**、ログに残して取り込みの記録を進める（AI案。1つのスレッドのせいで全体が止まらないように）
  - 「1つのスレッドの失敗」は、GraphQL の別名だけの失敗（errors・消えた・形が合わない）と、そのリポジトリだけの 403・404（REST の `latest_comment_url`・ワークフロー実行）。つながらない・401・利用制限・GitHub の障害は、その回の全体をやり直す（6.3）（⑭ S3a で決めた）。まとめた分解（`POST /graphql`）そのものの 403・404 は、リポジトリごとの拒否ではない（GraphQL はリポジトリごとの拒否を 200 と errors で返す）ため、GitHub の障害としてその回の全体をやり直す（⑮ IR-03）
  - やり直すスレッドがある回は、GitHub の通知の問い合わせの記録（ETag・前回の成功の時刻）も進めない。進めると、次の回が 304 になり、やり直すスレッドが届かないため（⑭ S3a で決めた）
- 取り込みの途中でアプリが終わっても、記録を進めていない分は次に取り直す（I-5）
- 立ち上げ時の取り戻し（`catchup`）は、成功するまで続ける（つながらなかったら、次の回も `catchup`）。取り戻しで増えた出来事は、終わりに一覧の全体（`events:reset`）で送り、定期の取り込みで増えた分だけを `events:added` で送る（⑭ S3a で決めた）

### 5.3 PR の一覧

- 画面のリロード（F-20）と立ち上げ時に、`pr-list` が検索4本を同時に投げる（github-api.md 5.。D は ⑮ で足した。CR-022）
- 結果をまとめ（同じ PR は1つにする）、`core/waiting-reasons` で自分待ちの理由（domain-model.md 4.3）と自分の承認（4.5）を付け、更新の新しい順に並べて画面に返す
- 取得中にもう一度リロードが押されたら、新しく投げずに今の取得の結果を返す
- ⑭ S5 で決めた細部（build-plan.md 8.）:
  - 立ち上げ時の取り戻しと同時に、サインインしたとき（PAT の貼り付け・サインインし直しを含む）に取る。そのときは取得中のものを捨てて取り直す（別のアカウントの一覧を出さないため）
  - 認証が切れた・サインアウトしたら取得をやめる。最後に取った一覧は残し、サインアウトでは消す（auth-flow.md 6.）。401 を受けたら認証の側に知らせる（auth-flow.md 5.）
  - 取得の状況は `AppState.prList`（`loading`・`error`）で画面に知らせる。検索が複数失敗したら、受け取りの状態と同じ重さの順で1つを返す。取れなかったときも前の一覧は残す
  - 検索の続きは `after` でたどり、10ページ（GitHub の検索の上限の1,000件）で止める。読めない PR（`nodes` の `null`）は外して数をログに書き、ほかの形の合わない PR があれば `github_error` にする
  - ログには件数・期間・時間・外した数だけを書く（`pr_list.fetched`。Q-02 の測定に使う）。依頼者の PC では、期間7日の62件を約1.6秒で取った（2026-11-27）

### 5.4 デスクトップ通知とその失敗

- `notify` は Electron の Notification で出す。タイトルは「種類・リポジトリ」、本文は「誰が・対象のタイトル」（AI案。抜粋は出さない。画面の外に出る文字を少なくするため）
  - ⑭ S4: 種類にはレビューの結果と CI の結果（GitHub の値のまま）を添え、リポジトリは一覧と同じ `owner/name #番号` にした（例: 「レビュー（修正依頼） · owner/name #7」「bob: 対象のタイトル」）。言葉は設定の言語（日本語・英語）で、画面の i18n と同じもの
- 取り込みは、定期の取り込み（`live`）で新しく保存した出来事を、画面に送るのと同時に `notify` に渡す（組み立て `index.ts` がつなぐ）。出すかは core の判定（domain-model.md 4.4）で決め、まとめずに1件ずつ、古い順に出す（⑭ S4）
- クリックされたら窓を前に出し（最小化していれば戻す。Mac では他のアプリより前に出す）、画面に `ui:focusEvent` を送る（F-08）。出したデスクトップ通知は、クリック・閉じる・失敗まで（多くて100件）持っておく（手放すとクリックを受け取れないことがあるため）
- `failed` を受けたら（試作で Mac でも出ることを確かめた）、Mac でアプリケーションフォルダの外なら `outside_applications_folder`、それ以外は `os_rejected` として画面に知らせる（N-09、Q-07）。OS がデスクトップ通知に対応していないときも `os_rejected`。次にデスクトップ通知が出せたら知らせを消す
- Mac（macOS 26）で、OS の設定で本アプリの「通知を許可」をオフにしても、Electron は `failed` ではなく `show` を出す（OS は頼みを受け付け、何も出さない。⑭ S4 の MC-03 で確かめた。CR-011）。アプリからは見分けられないため、試しのデスクトップ通知で利用者に確かめてもらう（D-033。component-frontend.md 3. の手順4と設定の画面）。OS の通知の設定を読む部品は足さない
- アプリケーションフォルダの外から開いても、同じ識別子のアプリを一度でもアプリケーションフォルダで開いていれば、OS は断らずに出す（⑭ S4 の MC-04）。`outside_applications_folder` になるのは、一度もアプリケーションフォルダに置かずに開いたとき（試作の一時フォルダ、DMG やダウンロードフォルダから初めて開く）と見込む。S7 の DMG で確かめる
- ログには、出した記録（出来事の id・種類・発生の時刻。`notify.shown`）と失敗（出来事の id・理由。`notify.failed`）を書く。タイトル・本文は書かない（S-09）
- 使い始めの案内 (4) の試しのデスクトップ通知も同じ部品で出す（⑭ S6b: `DesktopNotifier.sendTest`。設定の画面の「デスクトップ通知が出ないとき」からも使う。D-033）。1件出して5秒待ち、`show` なら `shown`、`failed` なら `failed`、どちらも来なければ `unknown` を返す。失敗したら出来事のときと同じく画面に知らせ、出せたら知らせを消す。クリックされたら窓を前に出すだけ（出来事は知らせない）。ログには結果だけを書く（`notify.test`）

---

## 6. 問い合わせの間隔と利用制限の管理

### 6.1 間隔

| 状況 | 間隔 |
| --- | --- |
| 平常 | 60秒。`X-Poll-Interval` がより長ければそれ（2026-11-26 に確かめた値は60） |
| 利用制限の残りが500を切った（REST・GraphQL のどちらか） | 4分（AI案。処理の30秒を足しても5分（N-01）に収まる間隔。GitHub 側で通知が作られるまでの遅れは別で、この間は5分を超えることがある。DR-10） |
| 残りが0、または GitHub が待つよう指示した（`retry-after`、二次的な利用制限） | 指示された時刻まで止める。受け取りの状態を `rate_limited` にする |
| ネットワーク・GitHub の障害 | 60秒のまま。続けて2回失敗したら状態を変える（6.3） |
| 認証が切れた（401） | 止める。利用者が認証し直すまで再開しない |
| OS がスリープから戻った | すぐ1回問い合わせる（Electron の `powerMonitor` の `resume`）（AI案） |

### 6.2 利用制限の予算

- REST と GraphQL は別々の枠（どちらも1時間5,000）。応答のヘッダー（`x-ratelimit-remaining`・`x-ratelimit-reset`・`x-ratelimit-resource`）を見て、枠ごとに残りを持つ
- 同時に投げる問い合わせは、REST と GraphQL を合わせて**4本まで**（Q-04）
- 見積もりは github-api.md 7.

### 6.3 エラーの分類と受け取りの状態

| 起きたこと | 受け取りの状態 | 画面に出すまで |
| --- | --- | --- |
| つながらない・時間切れ（30秒） | `offline` | 続けて2回（約2分。Q-06） |
| 401 | `auth_failed` | すぐ |
| 403・429 で、残りが0、または `retry-after` がある | `rate_limited` | すぐ |
| 5xx、想定外の応答（形が合わない） | `github_error` | 続けて2回 |
| 1つのリポジトリだけ 403・404（権限が無い、消えた） | 変えない | ログに残し、そのスレッドを飛ばす |
| リポジトリに限らない問い合わせ（GitHub の通知・まとめた分解・`GET /user`）の 403・404 | `github_error` | 続けて2回（⑮ IR-03。理由を出さずにやり直し続けないため） |
| 成功（304 を含む） | `ok` | 次の成功ですぐ消す |

---

## 7. 保存（ADR-009）

| ファイル | 中身 | 置き場所 |
| --- | --- | --- |
| `settings.json` | 設定（domain-model.md 2.） | Electron の `app.getPath('userData')`（利用者のユーザーフォルダの中。N-10） |
| `events.json` | 出来事、スレッドごとの取り込みの記録、GitHub の通知の問い合わせの記録 | 同上 |
| `token.bin` | safeStorage で暗号化したトークン | 同上（auth-flow.md） |
| `logs/` | ログ（1日1ファイル、7日で消す） | 同上 |

- **書き方**: 同じフォルダの一時ファイルに書き、ディスクに書き切ってから名前を置き換える。書き込みの途中で落ちても、前のファイルが残る
- **読み方**: 読み込んだら `schemaVersion` と zod のスキーマで検査する。読めない・合わないときは、元のファイルを `*.corrupt-日時` に退避して、空（設定は既定値）から始める。出来事は出来事の一覧の日数の分を GitHub から取り直す（Q-09）
- **消し方**: 立ち上げ時と1時間ごとに、発生から30日を過ぎた出来事を消す（N-10、AC-40）。取り込みの記録も、30日を過ぎて動きが無いスレッドのものは消す。1時間ごとの削除の後は、消したものが無くても出来事の一覧の日数以内の一覧を画面に送り直す（`app/events-refresh.ts`。立ち上げたままでも日数を過ぎた出来事を一覧から外すため。⑮ CR-016）
- **書く回数**: GitHub の通知が 200 で返った回は、出来事が増えなくても書く（`ETag`・前回の成功の時刻・スレッドの記録が進むため。I-5）。設定は変えたときだけ書く。304 のときは書かない（⑮ で実装に合わせて書き戻した。IR-19）
- **書く前の検査**: 出来事は、保存する前に読み込みと同じ zod のスキーマで検査し、合わないものは保存せずにログに残す（`store.invalid_events`。件数だけ）。形の違う値が1件でも保存されると、次の読み込みで `events.json` 全体を退避することになるため（⑮ IR-07）
- 退避したファイルは、7日で消す（AI案）
- ファイルは1行の JSON（字下げしない。大きくなる出来事のため）。⑭ S1 で決めた中身の形（`src/main/store/events-store.ts` の zod のスキーマが正）:

| ファイル | 項目 | 中身 |
| --- | --- | --- |
| `events.json` | `schemaVersion` | 1 |
| | `events` | 出来事（domain-model.md 2. の `GitHubEvent`）。同じ id は1件で、先に受け取ったものを残す（I-1） |
| | `githubNotifications` | GitHub の通知の問い合わせの記録: `etag`（前回の応答の ETag。CR-003）・`lastSuccessAt`（前回の成功の時刻） |
| | `threads` | スレッドの id ごとの取り込みの記録: `reason`（最新の理由）・`updatedAt`（スレッドの更新時刻。30日動きが無いかの判定）・`expandedUntil`（分解した時刻）・`participating`（参加中。戻さない）・`consecutiveFailures`（続けて失敗した回数） |
| `settings.json` | 設定（domain-model.md 2. の `Settings`） | 足りない項目は既定値で補う。知らない項目（新しい版で保存したファイルを古い版で読むとき）は捨てて読み、ログに数を書く（`store.unknown_keys_dropped`。CR-013）。範囲の外の値・知らない区分値・`schemaVersion` の違いがあれば壊れたものとして退避する。無いときは、変えるまでファイルを作らない |

---

## 8. OS との結合

| 機能 | 使うもの | メモ |
| --- | --- | --- |
| 窓（F-23・F-24） | `BrowserWindow` を1つ。`window-all-closed` で終了 | Mac の Dock・Cmd+Tab、Windows の Alt+Tab に出る（試作で確かめた）。`app.requestSingleInstanceLock()` で二重の立ち上げを防ぐ（自動起動と手動の重なりなど） |
| 画面の安全（ADR-007、Q-11） | `contextIsolation: true`・`nodeIntegration: false`・`sandbox: true`。画面から別の URL へ移る・新しい窓を開くことを止める（`will-navigate`・`setWindowOpenHandler`） | CSP は component-frontend.md |
| 自動起動（F-25） | `app.setLoginItemSettings`・`getLoginItemSettings` | Mac は試作で確かめた。Windows は確かめていない（D-021）。⑭ S6a: 変えた後に OS から読み直した値を返し、画面に知らせる（`app/login-item.ts`）。開発用の立ち上げでは Electron そのものがログイン項目に入るため、確かめは配布物と同じ作りのビルドで（manual-checklist.md の MC-10） |
| アプリケーションフォルダへの移動（F-36 (1)） | `app.isInApplicationsFolder()`・`app.moveToApplicationsFolder()` | DMG の中（読み取り専用）から開いた場合も移せるか、署名しないアプリで動くかは ⑭ で手動で確かめる。⑭ S6b: `app/applications-folder.ts`。Mac の配布物だけで動かし、開発用の立ち上げでは移さない（`node_modules` の Electron を移さないため）。利用者が許可の確認でやめた・移せなかったら `internal`。ダウンロードフォルダに置いた ad-hoc 署名のアプリは、移して開き直せた（manual-checklist.md の MC-11）。元のアプリはダウンロードフォルダに残った（Electron は元をゴミ箱に入れようとするが、失敗しても止めない） |
| ブラウザで開く（F-12・F-17・F-36 (3)） | `shell.openExternal` | `core/url-guard` を通したものだけ（I-8） |
| OS の通知の設定を開く（N-09・F-36 (4)） | `shell.openExternal` | 開く先はメインが OS ごとに決めた固定の先だけ（S-06）。Mac は `x-apple.systempreferences:com.apple.Notifications-Settings.extension`（macOS 13 以降のシステム設定の「通知」）、Windows は `ms-settings:notifications`（⑭ S4） |
| コピー（F-34） | `clipboard.writeText` | URL の検査を通したものだけを、改行でつないで書く（⑭ S6a: `app/external.ts`。1件でも通らなければ全体を断り、0件なら書かない） |
| 設定の変更（F-09・F-16・F-26・F-32・F-33・F-35） | `store/settings-store` | ⑭ S6a: `app/settings-change.ts`。保存して画面に知らせる。出来事の一覧の日数が変わったら、保存してある出来事から一覧を入れ替える（`events:reset`。取り直さない。domain-model.md 5.）。PR の一覧の期間が変わったら、取得中でも取り直す。デスクトップ通知・言語は使う側が毎回設定を読む。画面の配色が変わったら、`nativeTheme.themeSource` に入れ直す（CR-012。画面の `prefers-color-scheme` がそれに従う） |
| スリープからの復帰 | `powerMonitor` | 6.1 |
| メニュー | `Menu` | 既定のメニューの「再読み込み」（画面ごと読み直す）と「開発者ツール」は配布物では外す。キーボードの割り当ては component-frontend.md 5.（AI案）。⑭ S6a: 開発中も「再読み込み」（Cmd+R）は入れず、開発者ツールと強制の再読み込み（Shift+Cmd+R）だけを足す（Cmd+R を PR の一覧のリロードに使うため。`app/window.ts` の `applicationMenuTemplate`） |

---

## 9. テストのしやすさ（test-strategy.md との対応）

| 差し替える所 | 本物 | テストでの偽物 |
| --- | --- | --- |
| 時計 | `Date.now`・タイマー | 偽の時計（Vitest のタイマー） |
| GitHub への HTTP | `fetch` | 模擬の GitHub（MSW など）と、記録した応答（github-api.md 8.） |
| ファイル | ユーザーフォルダ | テストごとの一時フォルダ |
| デスクトップ通知 | Electron の Notification | 出した通知を記録する偽物 |
| トークンの暗号化 | safeStorage | そのまま返す偽物（テスト用のダミーの文字列だけを使う） |

`core` はどれも使わないため、偽物なしで試せる。

---

## 10. 要件との対応

| 要件 | 部品 |
| --- | --- |
| F-01〜F-05 | ingest、github（notifications・timeline・workflow-runs）、core（expand-thread・participation・mention） |
| F-06・N-07 | ingest（catchup・6.1）、store |
| F-07・F-08・F-09 | notify、core（should-notify） |
| F-14〜F-18・F-20 | pr-list、github（pr-search）、core（waiting-reasons） |
| F-12・F-17・F-34 | app（external）、core（url-guard） |
| F-23・F-24・F-25 | app（window・login-item） |
| F-27・F-28 | auth |
| F-31 | app（update-check）、github（releases） |
| F-36 | app（applications-folder・external）、auth、notify |
| N-01・N-04・N-08 | ingest（scheduler・ingest-status）、github（rate-budget） |
| N-05・N-06 | auth、github（GET と GraphQL の query だけ） |
| N-09 | notify |
| N-10・Q-09 | store |
| Q-15 | log |

---

## 11. 未定・要確認

| 項目 | 状態 |
| --- | --- |
| HTTP の部品 | 決めた（⑪）: Node.js の `fetch` をそのまま使う（coding-standards.md 1.） |
| ログの部品 | 決めた（⑪）: 自前の小さな仕組み（coding-standards.md 1.、security-rules.md S-09） |
| `app.moveToApplicationsFolder()` が署名しないアプリ・DMG の中から動くか | ad-hoc 署名のアプリをダウンロードフォルダから移せることは**確かめた**（2026-11-27。⑭ S6b の MC-11。元のアプリは残った）。DMG の中からは S7 の DMG で確かめる（AI） |
| 版が変わったとき、キーチェーンの確認が出るのが safeStorage を呼んだときか、立ち上げ直後か（auth-flow.md 4.） | **確かめた**（2026-11-30。⑭ S7a の MC-13）: safeStorage を呼んだとき（案内の「続ける」の後）。立ち上げ直後には出ない |
| Windows の自動起動・デスクトップ通知 | 確かめていない（D-021）。⑫ のリスク登録簿 |
| `/Applications` に置いた配布物でデスクトップ通知が出るか（試作は `~/Applications` だけで確かめた） | **確かめた**（2026-11-27。⑭ S4 の MC-01: `/Applications` に置いた ad-hoc 署名の配布物で出て、クリックで前に出た）。Mac の利用者は全員が管理者の権限を持つ（D-028。DR-07） |
| キーチェーンの確認で「許可」と「常に許可」のどちらを案内するか | **決めた**（2026-11-30。⑭ S7a。CR-014・D-037）: 「常に許可」。「許可」だと同じ立ち上げで2回、次に開いたときもまた出た |
