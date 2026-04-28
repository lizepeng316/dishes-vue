/// <reference types="vite/client" />

interface ImportMetaEnv {
    readonly VITE_APP_BASE_API: string
    // 更多环境变量...
}
declare global {
    interface ImportMeta {
        readonly env: ImportMetaEnv
    }
}
