import { doc, getDoc, onSnapshot, runTransaction } from 'firebase/firestore'
import { db } from '@/config/firebase'
import {
  TOKEN_LIMIT,
  TOKEN_WINDOW_MS,
} from '../constants/tokenUsage'

const usageRef = (userId) => doc(db, 'userTokenUsage', userId)

export function normalizeTokenUsage(data, now = Date.now()) {
  const usedTokens = Number(data?.usedTokens)
  const safeUsedTokens = Number.isFinite(usedTokens)
    ? Math.min(TOKEN_LIMIT, Math.max(0, usedTokens))
    : 0
  const storedLimitReachedAt = Number(data?.limitReachedAt)
  const limitReachedAt =
    safeUsedTokens >= TOKEN_LIMIT &&
    Number.isFinite(storedLimitReachedAt) &&
    storedLimitReachedAt > 0
      ? storedLimitReachedAt
      : null

  if (limitReachedAt && now - limitReachedAt >= TOKEN_WINDOW_MS) {
    return { usedTokens: 0, limitReachedAt: null }
  }

  return {
    usedTokens: safeUsedTokens,
    limitReachedAt,
  }
}

export function subscribeToTokenUsage(userId, onChange) {
  return onSnapshot(
    usageRef(userId),
    (snapshot) => onChange(normalizeTokenUsage(snapshot.data())),
    (error) => console.error('[Firestore] uso de tokens:', error),
  )
}

export async function hasTokenQuotaAvailable(userId) {
  const snapshot = await getDoc(usageRef(userId))
  const usage = normalizeTokenUsage(snapshot.data())
  return usage.usedTokens < TOKEN_LIMIT
}

export async function assertTokenQuotaAvailable(userId) {
  if (!(await hasTokenQuotaAvailable(userId))) {
    throw new Error(
      'Você atingiu o limite de 52.000 tokens. O uso será liberado novamente 24 horas após o limite ser preenchido.',
    )
  }
}

export async function recordTokenUsage(userId, tokensUsed) {
  if (!Number.isFinite(tokensUsed) || tokensUsed < 0) {
    throw new Error('A quantidade de tokens recebida pela IA é inválida.')
  }

  const ref = usageRef(userId)
  const now = Date.now()

  return runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(ref)
    const current = normalizeTokenUsage(snapshot.data(), now)
    const usedTokens = Math.min(TOKEN_LIMIT, current.usedTokens + tokensUsed)
    const limitReachedAt =
      usedTokens >= TOKEN_LIMIT ? current.limitReachedAt ?? now : null
    const nextUsage = { usedTokens, limitReachedAt }

    transaction.set(ref, {
      ...nextUsage,
      updatedAt: now,
    })

    return nextUsage
  })
}
