interface ImportMetaEnv {
  /** Base URL of the API. Leave empty when the API is served from the same origin under /api. */
  readonly VITE_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
