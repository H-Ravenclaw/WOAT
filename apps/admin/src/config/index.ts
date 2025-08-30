// Deduplicate: re-export shared config and constants to keep a single source of truth
export { default as config, config as default, APP_CONSTANTS }
  from '@shared/config'
export type { Config, AppConstants } from '@shared/config'
