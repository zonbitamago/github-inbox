# AGENTS.md

この案件で AI エージェントに守らせるルール。エージェントを問わないルールの正はこのファイル（ADR-013）。要件定義フェーズで骨子を作り、設計フェーズの ⑪ 規約設計で実装向けに広げた。

## プロジェクトの現在地

- 「自分に関わる GitHub の通知」と「自分に関連する PR の一覧」を見るためのデスクトップアプリ **github-inbox**（D-027）
- 作り: Electron + React + TypeScript（ADR-003）。開発とビルドは electron-vite、配布物は electron-builder（ADR-014）。サーバーは無く、各自の PC から GitHub に直接問い合わせる（ADR-001）
- AI駆動開発フレーム（要件定義 v0.5 / 設計 v0.4 / 実装 v0.2）に沿って進めている。現在は **実装フェーズの ⑮ 統合検証**（⑭ ではスライスを直列で作った。要件定義は 2026-11-26 に ⑤ で合意済み。設計は 2026-11-26 に ⑫ で「実装フェーズに進めてよい」と判定した）。作る順番と先に固める範囲（barrier）は `docs/build/build-plan.md`。barrier（B0〜B4）は 2026-11-26 に `main` に入れ、**契約を凍結した**（`dd8bbb2`。build-plan.md 6.4。CI の結果の分解は、⑬ の 0-7 の記録の後に足した）。⑭ のスライス S1（骨格）を 2026-11-26 に `main` に入れた（PR #9）。続けて、coding-standards.md の決まりを ESLint・テスト・dependency-cruiser に移した（PR #10）。S2 の前の確認（build-plan.md 5. の 0-4・0-5）で、会社の Organization が OAuth App のアクセス制限を有効にしていると分かり、**認証は classic PAT の貼り付けだけにした**（2026-11-27。CR-007・D-031。凍結した契約からデバイスフローを外した。PR #11）。S2（認証）を 2026-11-27 に `main` に入れた（PR #12）。S3（出来事）は2つの PR に分け、S3a（メインの取り込み）を 2026-11-27 に `main` に入れた（PR #13）、S3b（画面）も同じ日に入れた（PR #14）。S4（デスクトップ通知）も同じ日に入れた（PR #15。実機の確かめで分かったことは CR-011・D-033）。S5（PR の一覧）も同じ日に入れた（PR #16）。S6（設定・案内・OS）は2つの PR に分け（S6a 設定の画面とその効き目、S6b 使い始めの案内と OS）、S6a を同じ日に `main` に入れた（PR #17）、S6b も同じ日に入れた（PR #18）。S6b の後の依頼者の確かめで、画面の配色をアプリの設定でも選べるようにすると決めた（CR-012・D-034）。その確かめで、古い版が新しい版で増えた設定の項目を「壊れている」として設定を全部消すと分かり、知らない項目は捨てて読むことにした（CR-013・D-035）。この2つを 2026-11-27 に `main` に入れた（PR #19）。S7（配布）は2つの PR に分け（S7a 配布物の設定・リリースの仕組み・配布物での手動の確かめ、S7b E2E）、S7a を 2026-11-30 に `main` に入れた（PR #20）、S7b も同じ日に入れた（PR #21）。これで ⑭ を終えた（build-plan.md 13.）。⑮ では、契約のずれを回収して 2026-11-30 に `main` に入れた（PR #22。CR-015〜017）。受け入れのための版 0.1.0 を 2026-11-30 に公開し、依頼者が5営業日（12/4 ごろまで）使って確かめている（integration-review.md 4.1）。その期間中に、依頼者が見本から見た目を選び直した（白を基調に青緑の色味・アイコン・高い密度。Mac はタイトルバーと上の帯を一体に。CR-018・D-038）。これを 0.1.1 として 2026-12-01 に公開した（PR #24・#25）。リリースのたびに下書きの Release が2つできる件は、下書きを先に1つ作る形に直した（Issue #26・PR #27）。続けて、トークンを設定する前の画面（使い始めの案内）も、依頼者が見本から「左に手順の一覧」の形を選んだ（CR-019・D-039）。これと、依存の cross-spawn の勧告の直し（PR #30）を、0.1.2 として 2026-12-01 に公開した（PR #29・#31）。0.1.2 では下書きの Release が1つだけでき、Issue #26 を閉じた。続けて、技術者が AI に見た目の意見を求め、見本から、一覧の青緑と太字を絞る・設定の画面を行の形にする・案内の手順2と3を直す案を選んだ（上の帯の色は残す。CR-020・D-040）。**残り**: 依頼者が新しい版（0.1.1 か 0.1.2）への入れ替えで AC-31・MC-13 を、新しい見た目で MC-19 と「見え」（integration-review.md 5.。CR-019 の案内の形も）を確かめる。AI が読み取りだけで見る R-04・R-09・R-10・AC-33 は、期間の終わりに使っている PC のログでまとめて見る（依頼者が決めた）。その後に受け入れの判定（integration-review.md 7.）。記録は `docs/build/review/integration-review.md`。手で確かめる項目は `docs/build/manual-checklist.md`
- 開発は1人（技術者）＋ AI 1体の直列（D-002）

## 文書の地図

| 知りたいこと | 文書 |
| --- | --- |
| 使う人向けの説明（入れ方・使い方・安全のために・困ったとき）と、開発の始め方 | `README.md`（⑮ で作った。Releases の説明と入れ方をそろえる） |
| 何のために作るか・やらないこと | `docs/requirements/intent.md`、`docs/requirements/summary.md` |
| 決めたことと理由（業務） | `docs/requirements/decisions.md`。**作業の前に読む** |
| やること・受け入れ条件 | `docs/requirements/requirements.md`、`docs/requirements/acceptance.md` |
| 言葉と区分値 | `docs/requirements/business-data.md`、`docs/design/components/domain-model.md` 6. |
| 技術の判断と理由 | `docs/design/adr/`（一覧は `README.md`） |
| 全体の構成 | `docs/design/architecture/` |
| 非機能の目標・テストの方針 | `docs/design/quality/` |
| 型・判定の決まり・不変条件 | `docs/design/components/domain-model.md` |
| メインプロセス・画面の部品 | `docs/design/components/component-backend.md`、`component-frontend.md` |
| IPC・GitHub API・認証の契約 | `docs/design/api-contract/` |
| 書き方の規約 | `docs/design/conventions/`（coding-standards・test-conventions・security-rules・design-system・build-and-release） |
| 作る順番・barrier・契約の凍結・変更要求 | `docs/build/build-plan.md`、`docs/build/change-requests/` |

- `docs/requirements/mockup/` は要件確認用の使い捨て。実装の土台にせず、見た目もそこから決めない（見た目は `docs/design/conventions/design-system.md` に従う）

## 言葉

- 言葉の定義と区分値は `docs/requirements/business-data.md` に従う。実装の都合で設計に加えた区分値（受け取りの状態など）は `docs/design/components/domain-model.md` 6. にある。この2つに無い区分値やコードを新しく作らない
- 「通知」と単独では書かず、「デスクトップ通知」（本アプリが OS に出すもの）か「GitHub の通知」かを明記する。コードでも `notification` を単独で名前に使わない（coding-standards.md 3.）

## 行動ルール

1. **過信防止**: 不明な点は推測せず、質問として返す（業務のことは依頼者、技術のことは技術者）。空欄・「未定」の項目を推測で埋めない
2. **網羅性優先**: 1つの正解を出すより、複数の選択肢を提示する
3. **構造化出力**: 回答は対応する成果物ファイルの形式に沿う。確定事項はファイルに、検討中の事項は対話に置く
4. **理由の明示**: 提案には根拠と代替案を必ず添える
5. **「やらない」も提案**: 全てを実装する案だけでなく、Won't とする案も出す
6. **業務と技術の翻訳**: 技術用語には平易な言い換えを添え、業務上の言葉には技術的な含意を明示する
7. **設計を勝手に変えない**: ADR・設計書と違うことをしたくなったら、実装する前に技術者に聞く。設計書が間違っていそうなときも、黙って直さずに聞く
8. **契約を勝手に変えない**: `src/shared/`（共有の型・区分値・IPC の契約）、`docs/design/api-contract/` にある GitHub API と IPC のチャンネルは、文書を先に直し、技術者の確認を得てからコードを直す。凍結した後（build-plan.md 6.）は、実装を止めて `docs/build/change-requests/CR-NNN.md` を起票し（手戻りタグを付ける）、技術者が決めてから直す
9. **部品を勝手に足さない**: npm のパッケージを足すときは、先に技術者に聞く（coding-standards.md 1.）
10. **判定は `src/main/core/` に、テストを先に**: 出来事の分解・種類・自分待ちの理由・デスクトップ通知を出すか・URL の検査は、I/O を持たない関数として `src/main/core/` に書き、先にテストを書く（ADR-011、test-conventions.md 4.1）
11. **コミット・push・PR は頼まれたときだけ**行う。作業はブランチで行い、`main` には CI が通り技術者が見た PR だけを入れる（coding-standards.md 5.・10.）
12. **文書の追従**: コードや設定を変えたら、関係する設計書・README・AGENTS.md・CLAUDE.md を直す必要があるかを確かめ、要るなら同じ作業で直す。後の工程で前の文書の「未定」を決めたら、その「未定」の欄も直す。完了を報告するときは、直した文書を挙げるか、直す必要が無い理由を1行で書く
13. **決まり（検査）を緩めない**: CI を通すために ESLint の設定・構造の検査の設定（`.dependency-cruiser.cjs`）・`test/config/`・`test/contract/`・`scripts/check-*.ts`・`.github/` を変えない。決まりを1か所だけ外すときは、`eslint-disable-next-line <決まりの名前> -- <理由>` と書く。決まりそのものを変えたいときは技術者に聞く。変えたら PR の本文で申告する（coding-standards.md 9.、build-plan.md 6.3）

## 特に守る範囲

| フォルダ | 決まり |
| --- | --- |
| `src/main/core/` | I/O を持たない。核の不変条件のうち判定に関わるもの（domain-model.md 7. の I-2・I-3・I-6・I-8 と I-1 の分解の側）を守る場所。規則を変えるときは domain-model.md を先に直す。詳しくは `src/main/core/CLAUDE.md` |
| `src/main/store/` | 出来事と取り込みの記録を同じ書き込みで保存する（I-5）。同じ出典は1件に重ねる（I-1）。30日を過ぎたものを消す（I-4）。書き方は ADR-009・component-backend.md 7. |
| `src/shared/` | 画面とメインの契約の唯一の正。詳しくは `src/shared/CLAUDE.md` |
| `src/main/github/` | GitHub につなぐ唯一の場所。github-api.md に無い API を使わない。書き込みをしない |
| `src/main/auth/` | トークンを扱う唯一の場所。トークンを外に出さない |

## セキュリティの要点（全体は security-rules.md）

- **リポジトリは公開する**（ADR-005）。コード・文書・テストのデータ・コミットのメッセージに、会社名・Organization 名・実在の人やリポジトリの名前・社内の事情・実データを書かない
- テストの GitHub の応答は、実際の応答を記録して架空のデータに置き換えたものだけを使う（test-conventions.md 3.）
- 本物のトークンをテスト・設定・ログに入れない
- GitHub に書き込む API を呼ばない（N-06）
- GitHub から取った文字は文字としてだけ出す。外で開く URL は `https://github.com/` のものだけ
