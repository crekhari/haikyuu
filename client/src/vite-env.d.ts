/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_DISCORD_CLIENT_ID: string
  // Set to the commit SHA by the deploy workflow. Missing in local dev.
  readonly VITE_BUILD_SHA?: string
}
