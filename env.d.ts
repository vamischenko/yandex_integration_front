/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Базовый URL API, например https://api.example.com/api */
  readonly VITE_API_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
