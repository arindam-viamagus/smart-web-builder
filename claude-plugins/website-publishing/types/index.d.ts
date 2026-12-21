export type BuildState = 'ready' | 'building' | 'failed' | 'unknown'

export type Build = { state: BuildState; url?: string }

export type SiteStatus = {
  checkedAt: string
  isRepo: boolean
  branch: string
  uncommitted: number
  unpushed: number
  unpublished: number
  lastEdit?: { subject: string; when: string }
  live?: { version: string; date: string; note: string; isRollback: boolean }
  draftBuild: Build
  liveBuild: Build
  release?: { name: string; state: BuildState; url: string }
  problem?: string
}

declare module 'claude-code' {
  interface PluginState {
    'website-publishing': {
      status: Shaped<SiteStatus | null>
      isRefreshing: boolean
    }
  }
}
