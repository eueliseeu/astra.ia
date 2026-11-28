import { memo } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import CodeBlock from './CodeBlock'

const components = {
  // Blocos de código (```linguagem ... ```)
  pre({ children }) {
    const child = Array.isArray(children) ? children[0] : children
    const className = child?.props?.className || ''
    const language = /language-([\w+#-]+)/.exec(className)?.[1]
    const code = String(child?.props?.children ?? '').replace(/\n$/, '')

    return <CodeBlock language={language} code={code} />
  },

  // Código inline (`let`, `const`...)
  code({ children, className }) {
    return (
      <code
        className={`rounded-md bg-white/10 px-1.5 py-0.5 font-mono text-[0.85em] text-[#e6c86e] ${className ?? ''}`}
      >
        {children}
      </code>
    )
  },

  p: ({ children }) => <p className="my-2 first:mt-0 last:mb-0">{children}</p>,
  strong: ({ children }) => (
    <strong className="font-semibold text-white">{children}</strong>
  ),
  em: ({ children }) => <em className="italic">{children}</em>,
  ul: ({ children }) => (
    <ul className="my-2 list-disc space-y-1 pl-5">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="my-2 list-decimal space-y-1 pl-5">{children}</ol>
  ),
  li: ({ children }) => <li className="pl-0.5">{children}</li>,
  h1: ({ children }) => (
    <h1 className="mb-2 mt-4 text-lg font-semibold text-white">{children}</h1>
  ),
  h2: ({ children }) => (
    <h2 className="mb-2 mt-4 text-base font-semibold text-white">{children}</h2>
  ),
  h3: ({ children }) => (
    <h3 className="mb-1.5 mt-3 text-sm font-semibold text-white">{children}</h3>
  ),
  a: ({ href, children }) => (
    <a
      href={href}
      target="_blank"
      rel="noreferrer noopener"
      className="text-[#e6c86e] underline underline-offset-2 hover:opacity-80"
    >
      {children}
    </a>
  ),
  blockquote: ({ children }) => (
    <blockquote className="my-2 border-l-2 border-white/20 pl-3 text-white/70">
      {children}
    </blockquote>
  ),
  hr: () => <hr className="my-3 border-white/10" />,
  table: ({ children }) => (
    <div className="my-3 overflow-x-auto">
      <table className="w-full border-collapse text-left text-[13px]">
        {children}
      </table>
    </div>
  ),
  th: ({ children }) => (
    <th className="border border-white/10 bg-white/5 px-2.5 py-1.5 font-medium">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="border border-white/10 px-2.5 py-1.5">{children}</td>
  ),
}

function MarkdownMessage({ text, showCursor = false }) {
  const markdownComponents = {
    ...components,
    p({ children, node }) {
      const isLastParagraph =
        showCursor && node?.position?.end?.offset >= text.trimEnd().length

      return (
        <p className="my-2 first:mt-0 last:mb-0">
          {children}
          {isLastParagraph && (
            <span
              className="ml-0.5 inline-block h-[1em] w-[2px] animate-pulse bg-white/50 align-middle"
              aria-hidden="true"
            />
          )}
        </p>
      )
    },
  }

  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
      {text}
    </ReactMarkdown>
  )
}

export default memo(MarkdownMessage)
