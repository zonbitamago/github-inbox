# ビルドと配布（build-and-release.md）

- 作成: 2026-11-26（⑪ 規約設計）
- 入力: ADR-005・008・014、[test-strategy.md](../quality/test-strategy.md) 3.、[security-rules.md](security-rules.md)、requirements.md F-29〜F-31・C-03・C-07、[試作の記録](../review/spike-unsigned-electron-mac.md)
- 状態: 技術者が確認済み（2026-11-26）。Mac は両対応の1つ（ADR-014）、Hardened Runtime は入れたまま（2.）を技術者が決めた。「AI案」と書いた項目も技術者がこの内容で確認した
- 更新: 2026-11-30 ⑭ S7a で `electron-builder.yml`・`release.yml` を作り、2.・3. を実物に合わせた。案内するボタンを「常に許可」にし（CR-014・D-037）、版を上げたときの Gatekeeper の警告を 5. に足した。アイコンを決めた（6.。D-036）
- 更新: 2026-11-30 ⑭ S7b で、`ci.yml` の E2E のジョブを作った（3.）。テスト用のビルド（`out/e2e/`）を配布物から外した（2.）
- 更新: 2026-11-30 ⑮ で、詳しい手順書（F-37）を README.md に置いた（5.）

---

## 1. 名前と識別子

| 項目 | 値 | メモ |
| --- | --- | --- |
| アプリの名前 | `github-inbox` | D-027 |
| 配布用のリポジトリ | `zonbitamago/github-inbox`（個人の public リポジトリ。ADR-005） | 技術者が ⑬ で決めた（github-prs と同じアカウント。build-plan.md 1.） |
| ライセンス | MIT（`LICENSE`。著作権者は `zonbitamago`。本名を出さないため） | 技術者が ⑬ で決めた（使う部品が MIT で揃い、決めることが一番少ない。2026-11-26） |
| アプリの識別子（appId） | `io.github.zonbitamago.github-inbox` | **最初に配った後は変えない**。変えると、キーチェーンの項目・Windows のデスクトップ通知の登録・自動起動の登録が引き継がれない |
| 版 | `package.json` の `version`（SemVer）。タグは `v1.2.3` | 新しい版の確認（F-31）はタグと比べる |

---

## 2. electron-builder の設定

正は `electron-builder.yml`（⑭ S7a で作った）。識別子・Mac の署名と Hardened Runtime・許可（entitlements）・Windows の入れ方・下書きでの公開は、`test/config/electron-builder.test.ts` で確かめる（緩めると CI が落ちる）。

| 項目 | 値 | メモ |
| --- | --- | --- |
| 入れるもの | `out/**`（electron-vite の出力）を asar にまとめる。テスト用のビルド（`out/e2e/`）と E2E の結果（`out/e2e-results/`）は入れない | メインが実行時に読む `zod` などは、electron-builder が `node_modules` から足す |
| Mac | DMG、`universal`（Apple Silicon と Intel の両対応の1つ。ADR-014）、`identity: '-'`（ad-hoc 署名。C-03）、`hardenedRuntime: true`、分類は開発ツール | DMG には本アプリとアプリケーションフォルダへのショートカットを並べる（F-29、AC-43） |
| Windows | NSIS、x64、利用者ごとに入れる（`perMachine: false`・`allowElevation: false`。ADR-008）、スタートメニューに登録する（Windows のデスクトップ通知に要る） | |
| アイコン | `build/icon.png`（1024px。元の絵は `build/icon.svg`）。electron-builder が Mac 用・Windows 用に変える | 6. |
| 配布物の名前 | `github-inbox-<版>-universal.dmg`・`github-inbox-Setup-<版>.exe` | 5. の説明に合わせた（⑭ S7a） |
| 公開 | GitHub の `zonbitamago/github-inbox` に、下書きの Release として置く | 3. |

- **Hardened Runtime は入れたままにする**（2026-11-26 技術者が決めた）
  - Hardened Runtime は、Mac が動いているアプリを外からいじられないようにする保護。外から部品を差し込む・別の開発元の部品を読み込む・デバッガでのぞくといったことを止める。本アプリでは、すでに PC に入り込んだプログラムが本アプリに部品を差し込み、キーチェーンの鍵を引き出してトークンを読む道を塞ぐ（security-rules.md S-18、Q-10）
  - 公証（notarization）はしないが、上の保護のために入れる。試作もこの状態で確かめた（デスクトップ通知・キーチェーン・自動起動が動いた）
  - ad-hoc 署名との組み合わせで「起動に失敗しうる」という警告がビルド時に出る（試作の記録 4. の7、ADR-003）。試作では起動できたが、確かめたのは Apple Silicon の macOS 26 だけ。⑭ で配布物と同じ設定のビルドの起動を確かめ、起動しない環境が見つかったら、切るか許可を足すかを技術者が改めて決める
  - ⑭ S7a で、配布物と同じ設定の DMG（universal）を作り、Apple Silicon の macOS 26 で起動した。許可は electron-builder の既定の3つ（`allow-jit`・`allow-unsigned-executable-memory`・`disable-library-validation`）だった（manual-checklist.md の MC-16）。Intel の Mac・macOS 13〜15 はまだ確かめていない（R-08）
  - 許可（entitlements）を足すときは、技術者に聞く。`allow-dyld-environment-variables`（外から部品を差し込める環境変数を許す）は足さない
- Windows は x64 だけ（Q-13）。arm64 の Windows の利用者が出たら足す
- 署名はしない（C-03、W-08）。初回の Gatekeeper と SmartScreen の警告は Releases の説明で案内する（5.）

---

## 3. GitHub Actions

| ワークフロー | いつ | ランナー | 中身 |
| --- | --- | --- | --- |
| `ci.yml` | push・PR | ubuntu | `npm ci` → lint → 型検査 → 単体・結合・契約のテスト（網羅の測定を含む）→ `npm audit --audit-level=high` |
| `ci.yml`（E2E） | push・PR（⑭ S7b で、`main` への push だけから広げた） | macOS | テスト用のビルド（`npm run build:e2e`）を Playwright で立ち上げて E2E（test-strategy.md 3.、test-conventions.md 4.5）。check のジョブでは、配布物のビルドにテスト用のビルドのコードが入っていないことも確かめる |
| `release.yml` | `v*` のタグの push | ubuntu → macOS・Windows | 先に `draft` のジョブ（ubuntu）が、タグと `package.json` の版が合うかを確かめ、合えば下書きの Release を1つだけ作る（`gh release create --draft --verify-tag`。もうあれば作らない）。続いて各 OS で `electron-builder --publish always` を動かし、その下書きに配布物を置く。2つの OS が同じ下書きに同時に書かないよう、Mac → Windows の順に動かす（`max-parallel: 1`）。`GITHUB_TOKEN` だけを使い、`contents: write` はこの2つのジョブだけ。v0.1.0・v0.1.1 では electron-builder が下書きを作り、1つのジョブの中の同時のアップロードで下書きが2つできたため、先に作る形にした（#26） |
| Dependabot | 週1回 | — | npm と GitHub Actions（S-11） |

- Action はコミットの SHA で固定する。既定の `permissions` は `contents: read`（S-12）
- Release は下書きで作られる。技術者が説明（5.）を入れて、公開前の見直し（security-rules.md 2.）をしてから公開する
- electron-builder は、自動更新の部品が読む版の情報（`latest-mac.yml`・`latest.yml`）と差分の情報（`*.blockmap`）も下書きに置く。本アプリは自動更新を使わない（F-31 は Releases のページを開くだけ）ため、読まれない。置いたままでよい（AI案）

---

## 4. リリースの手順

1. `main` の CI が通っている
2. `package.json` の版を上げ、`v1.2.3` のタグを付けて push する（技術者が行う）
3. `release.yml` が Mac 用（DMG）と Windows 用（インストーラー）を作り、下書きの Release に置く
4. 下書きに 5. の説明と変更点を書く。公開前の見直しをする。説明は GitHub の画面（下書きの編集）で入れる。API（`PATCH /releases/{id}`）で入れるときは `tag_name` も渡す（渡さないと下書きのタグが `untagged-…` に外れた。#26）
5. 公開する。立ち上がっているアプリは、24時間以内に新しい版を知らせる（F-31）
6. 初めての版、Mac の版を上げたときの確認（キーチェーンの案内。F-36 (5)）、Windows で初めて配るときは、手動のチェックリストを通す（test-strategy.md 2.）

---

## 5. Releases の説明の素案（F-30）

```markdown
## 対応する OS
- macOS 13（Ventura）以降（Apple Silicon・Intel）
- Windows 10・11（64bit）

## 入れ方
- Mac: `github-inbox-<版>-universal.dmg` を開き、github-inbox をアプリケーションフォルダにドラッグします
- Windows: `github-inbox-Setup-<版>.exe` を開きます（管理者の権限は要りません）

## 初めて開くとき（署名していないため、OS の警告が出ます）
- Mac: 「開けません」という警告で「完了」を押し、システム設定の「プライバシーとセキュリティ」で「このまま開く」を押します
- Windows: 「Windows によって PC が保護されました」で「詳細情報」→「実行」を押します

その後は、アプリの案内に沿って進めてください。

## 版を上げたとき（Mac）
- 新しい DMG から、アプリケーションフォルダの github-inbox を置き換えます
- 初めて開くときと同じ警告が出ます。同じように「このまま開く」を押してください
- 開くとキーチェーンの確認が1回出ます。「常に許可」を押してください（アプリも事前に案内します）
```

- 案内するボタンは「常に許可」にした（⑭ S7a。「許可」だと同じ版でも開くたびに確認が出る。CR-014・D-037）。版を置き換えるたびに Gatekeeper の警告も出ることを ⑭ S7a で確かめ、「版を上げたとき」に足した。依頼者が文言を確かめた（2026-11-30。⑭ S7a。この素案で決めた）。詳しい手順書（F-37、S）は、この説明とアプリの案内で足りない人のためのもので、作るなら `docs/` ではなく Release か README に置く（AI案）。⑮ で README.md の「使い始める」「版を上げる」「困ったとき」に置いた（2026-11-30 技術者が決めた）。Releases の説明と README の入れ方は同じ中身にそろえる

---

## 6. 未定

| 項目 | 状態 |
| --- | --- |
| 配布用のリポジトリの持ち主のアカウント（appId に入る） | 決めた（⑬）: `zonbitamago`（1.） |
| アプリのアイコン | 決めた（2026-11-27。依頼者。D-036）: 濃い灰の地に、PR の分かれ道が受け取り箱に入る形。AI が4案を描き、依頼者が選んだ。GitHub のマーク（Octocat など）は使わない。`build/icon.svg` が元の絵で、`build/icon.png`（1024px）を electron-builder が使う |
| OAuth App の登録（auth-flow.md 1.） | 使わない（2026-11-27。CR-007・D-031）: 0-4 で依頼者が個人アカウントに「Inbox for GitHub」（CR-006）として登録したが、会社の Organization の OAuth App のアクセス制限のため使わない。client ID はコードに入れない。依頼者が登録を消した（2026-11-27） |
