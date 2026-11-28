import { buildSystemPrompt } from '../constants/systemPrompt'
import { TOKEN_LIMIT_ENABLED } from '../constants/tokenUsage'

const PROVIDER = (import.meta.env.VITE_AI_PROVIDER || 'openai').toLowerCase()
const API_KEY = import.meta.env.VITE_AI_API_KEY || ''
const MODEL =
  import.meta.env.VITE_AI_MODEL ||
  (PROVIDER === 'gemini' ? 'gemini-2.0-flash' : 'gpt-4o-mini')

function assertConfig() {
  if (!API_KEY) {
    throw new Error(
      'Chave da IA ausente. Defina VITE_AI_API_KEY no arquivo .env e reinicie o servidor.',
    )
  }
}

function toOpenAiMessages(systemPrompt, history) {
  return [
    { role: 'system', content: systemPrompt },
    ...history
      .filter((item) => item.role === 'user' || item.role === 'assistant')
      .map((item) => ({
        role: item.role,
        content: item.content,
      })),
  ]
}

async function callOpenAi(systemPrompt, history) {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${API_KEY}`,
    },
    body: JSON.stringify({
      model: MODEL,
      temperature: 0.7,
      messages: toOpenAiMessages(systemPrompt, history),
    }),
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(data?.error?.message || 'Falha ao chamar a OpenAI')
  }

  const text = data?.choices?.[0]?.message?.content?.trim()
  if (!text) {
    throw new Error('A OpenAI retornou uma resposta vazia')
  }

  const tokensUsed = data?.usage?.total_tokens
  if (
    TOKEN_LIMIT_ENABLED &&
    (!Number.isFinite(tokensUsed) || tokensUsed < 0)
  ) {
    throw new Error('A OpenAI não retornou o uso de tokens da resposta')
  }

  return {
    text,
    tokensUsed: Number.isFinite(tokensUsed) && tokensUsed >= 0 ? tokensUsed : null,
  }
}

async function callGemini(systemPrompt, history) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${API_KEY}`

  const contents = history
    .filter((item) => item.role === 'user' || item.role === 'assistant')
    .map((item) => ({
      role: item.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: item.content }],
    }))

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents,
      generationConfig: { temperature: 0.7 },
    }),
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(data?.error?.message || 'Falha ao chamar o Gemini')
  }

  const text = data?.candidates?.[0]?.content?.parts
    ?.map((part) => part.text || '')
    .join('')
    .trim()

  if (!text) {
    throw new Error('O Gemini retornou uma resposta vazia')
  }

  const tokensUsed = data?.usageMetadata?.totalTokenCount
  if (
    TOKEN_LIMIT_ENABLED &&
    (!Number.isFinite(tokensUsed) || tokensUsed < 0)
  ) {
    throw new Error('O Gemini não retornou o uso de tokens da resposta')
  }

  return {
    text,
    tokensUsed: Number.isFinite(tokensUsed) && tokensUsed >= 0 ? tokensUsed : null,
  }
}

export async function generateAssistantReply({
  history,
  personalization,
  userName,
}) {
  assertConfig()
  const systemPrompt = buildSystemPrompt(personalization, userName)

  if (PROVIDER === 'gemini') {
    return callGemini(systemPrompt, history)
  }

  return callOpenAi(systemPrompt, history)
}

export async function generateFollowUpSuggestions({ history }) {
  assertConfig()
  const prompt = `Com base na última pergunta do estudante e na resposta da Astro, crie exatamente duas perguntas curtas para o estudante continuar explorando o mesmo assunto. As perguntas devem abordar aspectos diferentes e específicos ao contexto. Responda somente com as duas perguntas, uma por linha, sem numeração ou introdução.`

  const { text, tokensUsed } =
    PROVIDER === 'gemini'
      ? await callGemini(prompt, history)
      : await callOpenAi(prompt, history)

  const suggestions = text
    .split('\n')
    .map((line) => line.replace(/^(?:[-*•]|\d+[.)])\s*/, '').trim())
    .filter(Boolean)

  if (suggestions.length !== 2) {
    throw new Error('A IA não retornou exatamente duas sugestões de continuação')
  }

  return { suggestions, tokensUsed }
}
