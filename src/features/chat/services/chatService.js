import {
  Timestamp,
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  limit,
  writeBatch,
} from 'firebase/firestore'
import { db } from '@/config/firebase'
import { GLOBAL_SEARCH_TTL_MS, TITLE_MAX } from '../constants/limits'
import {
  generateAssistantReply,
  generateFollowUpSuggestions,
} from './aiService'
import { TOKEN_LIMIT_ENABLED } from '../constants/tokenUsage'
import {
  assertTokenQuotaAvailable,
  hasTokenQuotaAvailable,
  recordTokenUsage,
} from './tokenUsageService'

const GLOBAL_CONTENT_MAX = 300

const chatRef = (chatId) => doc(db, 'chats', chatId)
const messagesCol = (chatId) => collection(db, 'chats', chatId, 'messages')
const globalCol = () => collection(db, 'globalSearches')

function mapChatDocs(snapshot) {
  return snapshot.docs
    .map((item) => ({
      id: item.id,
      ...item.data({ serverTimestamps: 'estimate' }),
    }))
    .sort((a, b) => {
      const aTime = a.updatedAt?.toMillis?.() || a.updatedAt?.seconds * 1000 || 0
      const bTime = b.updatedAt?.toMillis?.() || b.updatedAt?.seconds * 1000 || 0
      return bTime - aTime
    })
}

export function subscribeToMessages(chatId, onChange) {
  const messagesQuery = query(messagesCol(chatId), orderBy('createdAt', 'asc'))

  return onSnapshot(messagesQuery, (snapshot) => {
    onChange(
      snapshot.docs.map((item) => ({
        id: item.id,
        ...item.data({ serverTimestamps: 'estimate' }),
      })),
    )
  })
}

export function subscribeToChat(chatId, onChange) {
  return onSnapshot(
    chatRef(chatId),
    (snapshot) => {
      onChange(
        snapshot.exists()
          ? { id: snapshot.id, ...snapshot.data({ serverTimestamps: 'estimate' }) }
          : null,
      )
    },
    (error) => console.error('[Firestore] chat:', error),
  )
}

export function subscribeToUserChats(userId, onChange) {
  const chatsQuery = query(
    collection(db, 'chats'),
    where('userId', '==', userId),
    limit(40),
  )

  return onSnapshot(
    chatsQuery,
    (snapshot) => {
      onChange(mapChatDocs(snapshot))
    },
    (error) => {
      console.error('[Firestore] chats:', error)
      onChange([])
    },
  )
}

export function subscribeToGlobalSearches(
  onChange,
  onError,
  ttlMs = GLOBAL_SEARCH_TTL_MS,
) {
  const since = Timestamp.fromMillis(Date.now() - ttlMs)

  const globalQuery = query(
    globalCol(),
    where('createdAt', '>=', since),
    orderBy('createdAt', 'desc'),
    limit(100),
  )

  return onSnapshot(
    globalQuery,
    (snapshot) => {
      onChange(
        snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data({ serverTimestamps: 'estimate' }),
        })),
      )
    },
    (error) => {
      console.error('[Firestore] globalSearches:', error)
      onError?.(error)
    },
  )
}

async function addGlobalSearch({ userId, chatId, content }) {
  await addDoc(globalCol(), {
    userId,
    chatId,
    content: content.slice(0, GLOBAL_CONTENT_MAX),
    createdAt: serverTimestamp(),
  })
}

async function deleteGlobalSearchesOfChat(chatId) {
  const snapshot = await getDocs(
    query(globalCol(), where('chatId', '==', chatId)),
  )

  for (let i = 0; i < snapshot.docs.length; i += 400) {
    const batch = writeBatch(db)
    snapshot.docs.slice(i, i + 400).forEach((item) => batch.delete(item.ref))
    await batch.commit()
  }
}

export async function createChat({ chatId, userId, title, personalization }) {
  await setDoc(chatRef(chatId), {
    userId,
    title: title.slice(0, TITLE_MAX),
    personalization: personalization || '',
    pinned: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
}

export async function updateChatPersonalization(chatId, personalization) {
  await updateDoc(chatRef(chatId), {
    personalization: personalization || '',
    updatedAt: serverTimestamp(),
  })
}

export async function renameChat(chatId, title) {
  const nextTitle = title.trim().slice(0, TITLE_MAX) || 'Sem título'
  await updateDoc(chatRef(chatId), {
    title: nextTitle,
    updatedAt: serverTimestamp(),
  })
  return nextTitle
}

export async function setChatPinned(chatId, pinned) {
  await updateDoc(
    chatRef(chatId),
    pinned
      ? { pinned: true, pinnedAt: serverTimestamp() }
      : { pinned: false, pinnedAt: null },
  )
}

export async function deleteChat(chatId) {
  const snapshot = await getDocs(messagesCol(chatId))

  for (let i = 0; i < snapshot.docs.length; i += 400) {
    const batch = writeBatch(db)
    snapshot.docs.slice(i, i + 400).forEach((item) => batch.delete(item.ref))
    await batch.commit()
  }

  await deleteDoc(chatRef(chatId))

  try {
    await deleteGlobalSearchesOfChat(chatId)
  } catch (error) {
    console.error('[Firestore] limpar pesquisas globais:', error)
  }
}

export async function appendMessage(chatId, payload) {
  const ref = await addDoc(messagesCol(chatId), {
    ...payload,
    createdAt: serverTimestamp(),
  })
  await updateDoc(chatRef(chatId), { updatedAt: serverTimestamp() })
  return ref.id
}

export async function sendAndReply({
  chatId,
  userId,
  userName,
  content,
  personalization,
  isNewChat,
  history,
}) {
  if (TOKEN_LIMIT_ENABLED) {
    await assertTokenQuotaAvailable(userId)
  }

  if (isNewChat) {
    await createChat({
      chatId,
      userId,
      title: content,
      personalization,
    })
  } else {
    await updateChatPersonalization(chatId, personalization)
  }

  await appendMessage(chatId, {
    role: 'user',
    content,
  })

  addGlobalSearch({ userId, chatId, content }).catch((error) =>
    console.error('[Firestore] globalSearches:', error),
  )

  const replyHistory = [...history, { role: 'user', content }]
  const { text: reply, tokensUsed: replyTokens } = await generateAssistantReply({
    history: replyHistory,
    personalization,
    userName,
  })

  if (TOKEN_LIMIT_ENABLED) {
    await recordTokenUsage(userId, replyTokens)
  }

  const assistantMessageId = await appendMessage(chatId, {
    role: 'assistant',
    content: reply,
    feedback: null,
    followUpStatus: 'generating',
  })

  try {
    if (!TOKEN_LIMIT_ENABLED || (await hasTokenQuotaAvailable(userId))) {
      const { suggestions: followUpSuggestions, tokensUsed } =
        await generateFollowUpSuggestions({
          history: [...replyHistory, { role: 'assistant', content: reply }],
        })

      if (TOKEN_LIMIT_ENABLED) {
        await recordTokenUsage(userId, tokensUsed)
      }

      await updateDoc(
        doc(db, 'chats', chatId, 'messages', assistantMessageId),
        {
          followUpSuggestions,
          followUpStatus: 'ready',
        },
      )
    } else {
      await updateDoc(
        doc(db, 'chats', chatId, 'messages', assistantMessageId),
        { followUpStatus: 'skipped' },
      )
    }
  } catch (error) {
    console.error('[AI] follow-up suggestions:', error)
    await updateDoc(doc(db, 'chats', chatId, 'messages', assistantMessageId), {
      followUpStatus: 'error',
    }).catch((saveError) =>
      console.error('[Firestore] follow-up suggestions:', saveError),
    )
  }

  return reply
}

export function saveFeedback(chatId, messageId, feedback) {
  return updateDoc(doc(db, 'chats', chatId, 'messages', messageId), {
    feedback,
  })
}
