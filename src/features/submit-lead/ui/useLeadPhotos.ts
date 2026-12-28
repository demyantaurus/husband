'use client'

import { useEffect, useRef, useState } from 'react'

import {
  LEAD_PHOTO_MAX_COUNT,
  validateImageFileClient,
} from '@/shared/lib/validate-image-upload'

export type LeadPhotoItem = {
  id: string
  file: File
  url: string | null
}

function canPreview(file: File): boolean {
  const type = file.type.toLowerCase()
  const name = file.name.toLowerCase()
  if (/heic|heif/.test(type) || /\.(heic|heif)$/.test(name)) return false
  if (type.startsWith('image/')) return true
  return /\.(jpe?g|png|webp|gif|bmp)$/i.test(name)
}

export function useLeadPhotos() {
  const [photos, setPhotos] = useState<LeadPhotoItem[]>([])
  const [photoError, setPhotoError] = useState<string | null>(null)
  const photosRef = useRef(photos)

  useEffect(() => {
    photosRef.current = photos
  }, [photos])

  useEffect(() => {
    return () => {
      for (const item of photosRef.current) {
        if (item.url) URL.revokeObjectURL(item.url)
      }
    }
  }, [])

  function addPhotos(files: FileList | null) {
    setPhotoError(null)
    if (!files?.length) return

    const incoming = Array.from(files)
    const room = LEAD_PHOTO_MAX_COUNT - photos.length
    if (room <= 0) {
      setPhotoError(`Можно прикрепить не больше ${LEAD_PHOTO_MAX_COUNT} фото`)
      return
    }

    const slice = incoming.slice(0, room)
    if (incoming.length > room) {
      setPhotoError(`Добавлено ${room} из ${incoming.length}: лимит ${LEAD_PHOTO_MAX_COUNT}`)
    }

    for (const file of slice) {
      const clientError = validateImageFileClient(file)
      if (clientError) {
        setPhotoError(clientError)
        return
      }
    }

    const next = slice.map((file) => ({
      id: `${file.name}-${file.size}-${file.lastModified}-${Math.random().toString(36).slice(2, 8)}`,
      file,
      url: canPreview(file) ? URL.createObjectURL(file) : null,
    }))

    setPhotos((prev) => {
      const merged = [...prev, ...next]
      photosRef.current = merged
      return merged
    })
  }

  function removePhoto(id: string) {
    setPhotos((prev) => {
      const target = prev.find((item) => item.id === id)
      if (target?.url) URL.revokeObjectURL(target.url)
      const next = prev.filter((item) => item.id !== id)
      photosRef.current = next
      return next
    })
    setPhotoError(null)
  }

  function clearPhotoError() {
    setPhotoError(null)
  }

  function clearPhotos() {
    setPhotos((prev) => {
      for (const item of prev) {
        if (item.url) URL.revokeObjectURL(item.url)
      }
      photosRef.current = []
      return []
    })
    setPhotoError(null)
  }

  return {
    photos,
    photoError,
    addPhotos,
    removePhoto,
    clearPhotoError,
    clearPhotos,
    canAddMore: photos.length < LEAD_PHOTO_MAX_COUNT,
  }
}
