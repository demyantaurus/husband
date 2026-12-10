'use client'

import { Modal } from '@/shared/ui/Modal'

import { LeadForm } from './LeadForm'

type LeadModalProps = {
  open: boolean
  onClose: () => void
  serviceId?: string
  serviceTitle?: string
  sourcePage?: string
}

export function LeadModal({
  open,
  onClose,
  serviceId,
  serviceTitle,
  sourcePage,
}: LeadModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Оставить заявку"
      lead="Перезвоним, уточним задачу и согласуем время выезда."
    >
      <LeadForm
        serviceId={serviceId}
        serviceTitle={serviceTitle}
        sourcePage={sourcePage}
        onSuccess={onClose}
      />
    </Modal>
  )
}
