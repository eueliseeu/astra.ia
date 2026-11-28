import { useCallback, useEffect, useRef, useState } from 'react'
import { useAuth } from '@/features/auth/context/AuthContext'
import {
  saveFeedback,
  sendAndReply,
  subscribeToChat,
  subscribeToMessages,
} from '../services/chatService'
import { getDisplayFirstName } from '../utils/greeting'
import { readPersonalization, savePersonalization } from '../utils/userSettings'

export function useChat(initialChatId = null) {
  const { user } = useAuth()
  const uid = user?.uid
  const [chatId, setChatId] = useState(initialChatId)
  const [chatDetails, setChatDetails] = useState(null)
  const [messages, setMessages] = useState([])
  const [draft, setDraft] = useState('')
  const [personalization, setPersonalizationState] = useState(() =>
    readPersonalization(uid),
  )
  const [isSending, setIsSending] = useState(false)
  const [error, setError] = useState('')
  const [workingSeconds, setWorkingSeconds] = useState(0)
  const timerRef = useRef(null)
  const startedAtRef = useRef(null)

  const hasStarted = messages.length > 0

  // Se a conta mudar, carrega a personalização da conta nova (ou vazio)
  useEffect(() => {
    setPersonalizationState(readPersonalization(uid))
  }, [uid])

  const setPersonalization = useCallback(
    (value) => {
      setPersonalizationState(value)
      savePersonalization(uid, value)
    },
    [uid],
  )

  useEffect(() => {
    if (!chatId) {
      setMessages([])
      return undefined
    }
    return subscribeToMessages(chatId, setMessages)
  }, [chatId])

  useEffect(() => {
    if (!chatId) return undefined
    return subscribeToChat(chatId, setChatDetails)
  }, [chatId])

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        window.clearInterval(timerRef.current)
      }
    }
  }, [])

  const stopWorkingTimer = useCallback(() => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current)
      timerRef.current = null
    }
    startedAtRef.current = null
    setWorkingSeconds(0)
  }, [])

  const startWorkingTimer = useCallback(() => {
    stopWorkingTimer()
    startedAtRef.current = Date.now()
    setWorkingSeconds(0)
    timerRef.current = window.setInterval(() => {
      if (!startedAtRef.current) return
      const elapsed = Math.floor((Date.now() - startedAtRef.current) / 1000)
      setWorkingSeconds(elapsed)
    }, 250)
  }, [stopWorkingTimer])

  const startNewChat = useCallback(() => {
    setChatId(null)
    setMessages([])
    setDraft('')
    setError('')
  }, [])

  const openChat = useCallback((id) => {
    setChatId(id)
    setError('')
  }, [])

  const sendMessage = useCallback(async (suggestedContent) => {
    const content = (
      typeof suggestedContent === 'string' ? suggestedContent : draft
    ).trim()
    if (!content || isSending || !user) return

    const isNewChat = !chatId
    const currentChatId = chatId ?? crypto.randomUUID()
    const history = messages
      .filter((item) => item.role === 'user' || item.role === 'assistant')
      .map((item) => ({ role: item.role, content: item.content }))

    setDraft('')
    setError('')
    setIsSending(true)
    startWorkingTimer()

    if (isNewChat) {
      setMessages([{ id: 'pending-user', role: 'user', content }])
    }

    try {
      await sendAndReply({
        chatId: currentChatId,
        userId: user.uid,
        userName: getDisplayFirstName(user),
        content,
        personalization: personalization.trim(),
        isNewChat,
        history,
      })
      if (isNewChat) setChatId(currentChatId)
    } catch (err) {
      setDraft(content)
      if (isNewChat) {
        setChatId(null)
        setMessages([])
      }
      setError(err?.message || 'Algo deu errado. Tente novamente.')
    } finally {
      stopWorkingTimer()
      setIsSending(false)
    }
  }, [
    chatId,
    draft,
    isSending,
    messages,
    personalization,
    startWorkingTimer,
    stopWorkingTimer,
    user,
  ])

  const setFeedback = useCallback(
    (messageId, feedback) => {
      const message = messages.find((item) => item.id === messageId)
      if (!chatId || !message || message.role !== 'assistant') return
      if (messageId.startsWith('pending')) return

      const next = message.feedback === feedback ? null : feedback
      setMessages((current) =>
        current.map((item) =>
          item.id === messageId ? { ...item, feedback: next } : item,
        ),
      )
      saveFeedback(chatId, messageId, next).catch(() =>
        setError('Não foi possível salvar sua avaliação.'),
      )
    },
    [chatId, messages],
  )

  const likeMessage = useCallback(
    (messageId) => setFeedback(messageId, 'like'),
    [setFeedback],
  )

  const dislikeMessage = useCallback(
    (messageId) => setFeedback(messageId, 'dislike'),
    [setFeedback],
  )

  return {
    chatId,
    chatTitle: chatDetails?.id === chatId ? chatDetails.title : '',
    messages,
    draft,
    setDraft,
    personalization,
    setPersonalization,
    isSending,
    error,
    workingSeconds,
    hasStarted,
    sendMessage,
    likeMessage,
    dislikeMessage,
    startNewChat,
    openChat,
  }
}
