# ビルドと配布（build-and-release.md）

- 作成: 2026-11-26（⑪ 規約設計）
- 入力: ADR-005・008・014、[test-strategy.md](../quality/test-strategy.md) 3.、[security-rules.md](security-rules.md)、requirements.md F-29〜F-31・C-03・C-07、[試作の記録](../review/spike-unsigned-electron-mac.md)
- 状態: 技術者が確認済み（2026-11-26）。Mac は両対応の1つ（ADR-014）、Hardened Runtime は入れたまま（2.）を技術者が決めた。「AI案」と書いた項目も技術者がこの内容で確認した
- 更新: 2026-11-30 ⑭ S7a で `electron-builder.yml`・`release.yml` を作り、2.・3. を実物に合わせた。案内するボタンを「常に許可」にし（CR-014・D-037）、版を上げたときの Gatekeeper の警告を 5. に足した。アイコンを決めた（6.。D-036）
- 更新: 2026-11-30 ⑭ S7b で、`ci.yml` の E2E のジョブを作った（3.）。テスト用のビルド（`out/e2e/`）を配布物から外した（2.）
- 更新: 2026-11-30 ⑮ で、詳しい手順書（F-37）を README.md に置いた（5.）
- 更新: 2026-12-03 ⑮ 版を出す流れを整えた（技術者が決めた）。版の PR のマージ・タグの push・公開は、技術者の指示で AI が行ってよいことにした（4.）。Release の説明を版の PR に入れ、`release.yml` が下書きに入れる形にした（3.・5.）。公開前の見直しの #3・#4 を CI で行う（3.）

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
| `ci.yml` | push・PR | ubuntu | `npm ci` → 公開前の見直しの #3・#4（`npm run check:publish`。security-rules.md 2.）→ lint → 型検査 → 単体・結合・契約のテスト（網羅の測定を含む）→ `npm audit --audit-level=high` |
| `ci.yml`（E2E） | push・PR（⑭ S7b で、`main` への push だけから広げた） | macOS | テスト用のビルド（`npm run build:e2e`）を Playwright で立ち上げて E2E（test-strategy.md 3.、test-conventions.md 4.5）。check のジョブでは、配布物のビルドにテスト用のビルドのコードが入っていないことも確かめる |
| `release.yml` | `v*` のタグの push | ubuntu → macOS・Windows | 先に `draft` のジョブ（ubuntu）が、タグと `package.json` の版が合うかを確かめ、合えば下書きの Release を1つだけ作る（`gh release create --draft --verify-tag`。もうあれば作らない）。説明は、版の PR に入れた `docs/build/release-notes/<版>.md`（変わったこと）と `common.md`（共通の雛形）をつないで入れる（5.。`<版>.md` が無ければ止まる）。続いて各 OS で `electron-builder --publish always` を動かし、その下書きに配布物を置く。2つの OS が同じ下書きに同時に書かないよう、Mac → Windows の順に動かす（`max-parallel: 1`）。`GITHUB_TOKEN` だけを使い、`contents: write` はこの2つのジョブだけ。v0.1.0・v0.1.1 では electron-builder が下書きを作り、1つのジョブの中の同時のアップロードで下書きが2つできたため、先に作る形にした（#26） |
| Dependabot | 週1回 | — | npm と GitHub Actions。配布物に入るものは1つずつ、開発の道具のマイナー版・パッチは1本の PR にまとめる（S-11） |

- Action はコミットの SHA で固定する。既定の `permissions` は `contents: read`（S-12）
- Release は、説明（5.）の入った下書きで作られる。技術者が下書きを見直して（公開前の見直し。security-rules.md 2.）から公開する
- electron-builder は、自動更新の部品が読む版の情報（`latest-mac.yml`・`latest.yml`）と差分の情報（`*.blockmap`）も下書きに置く。本アプリは自動更新を使わない（F-31 は Releases のページを開くだけ）ため、読まれない。置いたままでよい（AI案）

---

## 4. リリースの手順

1. `main` の CI が通っている
2. 版を上げる PR を作る。`package.json` の版、Release の「変わったこと」（`docs/build/release-notes/<版>.md`。5.）、版ごとの記録（integration-review.md 4.1）を入れる。「変わったこと」が無いと CI が落ちる（`test/config/release-notes.test.ts`）
3. 公開前の見直し（security-rules.md 2.）の #2（禁止語）を手元で行う。#3・#4 は CI が PR ごとに見る
4. 版の PR を `main` に入れ、`main` の CI が通ったら、`v1.2.3` のタグを付けて push する
5. `release.yml` が、説明の入った下書きの Release を作り、Mac 用（DMG）と Windows 用（インストーラー）を置く
6. 技術者が下書きを見直し、公開する。立ち上がっているアプリは、24時間以内に新しい版を知らせる（F-31）
7. 初めての版、Mac の版を上げたときの確認（キーチェーンの案内。F-36 (5)）、Windows で初めて配るときは、手動のチェックリストを通す（test-strategy.md 2.）

- **誰が行うか**（2026-12-03 技術者が決めた）: 版の PR のマージ（4.）・タグの push（4.）・公開（6.）は、技術者が行うか、技術者の指示で AI が行う。AI は版を出すとき、この3つを始めにまとめて技術者に確かめる。公開の前の下書きの見直しは技術者が行う
- 下書きの説明を後で直すときは、GitHub の画面（下書きの編集）で直す。API（`PATCH /releases/{id}`）で直すときは `tag_name` も渡す（渡さないと下書きのタグが `untagged-…` に外れた。#26）。直した中身は `docs/build/release-notes/` にも戻す

---

## 5. Releases の説明の素案（F-30）

正は `docs/build/release-notes/` のファイル（2026-12-03 に、ここにあった素案を `common.md` に移した。文は変えていない）。

- `common.md`: 共通の雛形（対応する OS・入れ方・初めて開くとき・版を上げたとき（Mac））。`{version}` を版に置き換える
- `<版>.md`（例 `0.1.4.md`）: 版ごとの「変わったこと」。1行目を `## <版> で変わったこと` にする
- `release.yml` が、`<版>.md` → 空行 → `common.md`（`{version}` を置き換えたもの）の順につないで、下書きの説明にする

- 案内するボタンは「常に許可」にした（⑭ S7a。「許可」だと同じ版でも開くたびに確認が出る。CR-014・D-037）。版を置き換えるたびに Gatekeeper の警告も出ることを ⑭ S7a で確かめ、「版を上げたとき」に足した。依頼者が文言を確かめた（2026-11-30。⑭ S7a。この素案で決めた）。詳しい手順書（F-37、S）は、この説明とアプリの案内で足りない人のためのもので、作るなら `docs/` ではなく Release か README に置く（AI案）。⑮ で README.md の「使い始める」「版を上げる」「困ったとき」に置いた（2026-11-30 技術者が決めた）。Releases の説明と README の入れ方は同じ中身にそろえる

---

## 6. 未定

| 項目 | 状態 |
| --- | --- |
| 配布用のリポジトリの持ち主のアカウント（appId に入る） | 決めた（⑬）: `zonbitamago`（1.） |
| アプリのアイコン | 決めた（2026-11-27。依頼者。D-036）: 濃い灰の地に、PR の分かれ道が受け取り箱に入る形。AI が4案を描き、依頼者が選んだ。GitHub のマーク（Octocat など）は使わない。`build/icon.svg` が元の絵で、`build/icon.png`（1024px）を electron-builder が使う |
| OAuth App の登録（auth-flow.md 1.） | 使わない（2026-11-27。CR-007・D-031）: 0-4 で依頼者が個人アカウントに「Inbox for GitHub」（CR-006）として登録したが、会社の Organization の OAuth App のアクセス制限のため使わない。client ID はコードに入れない。依頼者が登録を消した（2026-11-27） |
