// electron-vite がビルドのときに置き換える import.meta.env の型。使うのは MODE だけ
// （src/main/index.ts のテスト用のビルドの分岐。普通のビルドは 'production'、テスト用のビルドは 'e2e'）
interface ImportMetaEnv {
  readonly MODE: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
