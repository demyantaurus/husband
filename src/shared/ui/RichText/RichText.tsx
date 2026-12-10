import { RichText as PayloadRichText } from '@payloadcms/richtext-lexical/react'

import { cn } from '@/shared/lib/cn'

import styles from './RichText.module.css'

type RichTextProps = {
  data: unknown
  className?: string
}

type EditorStateLike = {
  root: { children: unknown[] }
}

function isEditorState(value: unknown): value is EditorStateLike {
  return Boolean(
    value &&
      typeof value === 'object' &&
      'root' in value &&
      Array.isArray((value as { root?: { children?: unknown } }).root?.children),
  )
}

export function RichText({ data, className }: RichTextProps) {
  if (!isEditorState(data)) return null

  return (
    <PayloadRichText
      // Payload converter expects Lexical editor state
      data={data as never}
      className={cn(styles.root, className)}
    />
  )
}
