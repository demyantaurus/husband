'use client'

import { Button, toast, useDocumentInfo, useFormFields, useFormModified } from '@payloadcms/ui'
import { useEffect, useState } from 'react'

export function PushSendField() {
  const { id } = useDocumentInfo()
  const modified = useFormModified()
  const status = useFormFields(([fields]) => fields.status?.value)
  const audience = useFormFields(([fields]) => fields.audience?.value)
  const [total, setTotal] = useState<number | null>(null)
  const [confirming, setConfirming] = useState(false)
  const [sending, setSending] = useState(false)

  useEffect(() => {
    let cancelled = false
    fetch(`/api/push/send?audience=${encodeURIComponent(String(audience || 'all'))}`, {
      credentials: 'include',
    })
      .then((response) => response.json())
      .then((data: { total?: number }) => {
        if (!cancelled && typeof data.total === 'number') setTotal(data.total)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [audience])

  async function send() {
    setSending(true)
    setConfirming(false)
    try {
      const response = await fetch('/api/push/send', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: Number(id) }),
      })
      const data = (await response.json()) as {
        ok: boolean
        error?: string
        sent?: number
        failed?: number
      }
      if (!data.ok) {
        toast.error(data.error || 'Не удалось отправить уведомление')
        return
      }
      toast.success(`Отправлено: ${data.sent}${data.failed ? `, ошибок: ${data.failed}` : ''}`)
      window.setTimeout(() => window.location.reload(), 1200)
    } catch {
      toast.error('Не удалось отправить уведомление')
    } finally {
      setSending(false)
    }
  }

  const done = status === 'sent' || status === 'sending'
  const hint = !id
    ? 'Сначала сохраните уведомление.'
    : done
      ? 'Чтобы отправить ещё раз, создайте копию.'
      : modified
        ? 'Сохраните изменения перед отправкой.'
        : total === null
          ? null
          : `Получателей: ${total}`

  return (
    <div className="brigade-push">
      {hint ? <p className="brigade-push__hint">{hint}</p> : null}
      {done ? null : confirming ? (
        <div className="brigade-push__actions">
          <Button buttonStyle="primary" margin={false} onClick={send}>
            Да, отправить
          </Button>
          <Button buttonStyle="secondary" margin={false} onClick={() => setConfirming(false)}>
            Отмена
          </Button>
        </div>
      ) : (
        <Button
          buttonStyle="primary"
          margin={false}
          disabled={!id || modified || sending || total === 0}
          onClick={() => setConfirming(true)}
        >
          {sending ? 'Отправляем…' : 'Отправить'}
        </Button>
      )}
    </div>
  )
}
