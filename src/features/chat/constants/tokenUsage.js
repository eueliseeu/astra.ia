const tokenLimitFlag = import.meta.env.VITE_TOKEN_LIMIT_ENABLED

export const TOKEN_LIMIT_ENABLED =
  tokenLimitFlag?.trim().toLowerCase() !== 'false'
export const TOKEN_LIMIT = 52_000
export const TOKEN_WINDOW_MS = 24 * 60 * 60 * 1000
