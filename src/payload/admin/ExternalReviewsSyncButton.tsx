'use client'

import { Button, toast } from '@payloadcms/ui'
import { useState } from 'react'

export function ExternalReviewsSyncButton() {
  const [running, setRunning] = useState(false)

  async function syncNow() {
    setRunning(true)
    try {
      const response = await fetch('/api/external-reviews/sync', {
        method: 'POST',
        credentials: 'include',
      })
      const data = (await response.json()) as {
        ok?: boolean
        error?: string
        created?: number
        found?: number
        notified?: number
        errors?: Array<{ title: string; error: string }>
      }
      if (!response.ok || !data.ok) {
        toast.error(data.error || 'Не удалось проверить отзывы')
        return
      }
      const extra = data.errors?.length ? `, ошибок: ${data.errors.length}` : ''
      toast.success(
        `Найдено ${data.found ?? 0}, новых ${data.created ?? 0}, уведомлений ${data.notified ?? 0}${extra}`,
      )
      window.setTimeout(() => window.location.reload(), 900)
    } catch {
      toast.error('Не удалось проверить отзывы')
    } finally {
      setRunning(false)
    }
  }

  return (
    <Button buttonStyle="primary" margin={false} disabled={running} onClick={syncNow}>
      {running ? 'Проверяем…' : 'Проверить сейчас'}
    </Button>
  )
}
