import type { ReactNode } from 'react'

/** Minimal markdown for CMS blog body: paragraphs, ## headings, - lists. */
export function renderSimpleMarkdown(source: string): ReactNode[] {
  const blocks = source
    .replace(/\r\n/g, '\n')
    .trim()
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)

  return blocks.map((block, index) => {
    if (block.startsWith('## ')) {
      return <h2 key={index}>{block.slice(3).trim()}</h2>
    }

    const lines = block.split('\n')
    if (lines.every((line) => line.trim().startsWith('- '))) {
      return (
        <ul key={index}>
          {lines.map((line, i) => (
            <li key={i}>{line.replace(/^\s*-\s+/, '')}</li>
          ))}
        </ul>
      )
    }

    return <p key={index}>{lines.join(' ')}</p>
  })
}
