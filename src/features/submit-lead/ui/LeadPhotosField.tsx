'use client'

import { useId } from 'react'

import { LEAD_PHOTO_MAX_COUNT } from '@/shared/lib/validate-image-upload'

import styles from './LeadForm.module.css'
import type { LeadPhotoItem } from './useLeadPhotos'

type LeadPhotosFieldProps = {
  photos: LeadPhotoItem[]
  photoError: string | null
  canAddMore: boolean
  disabled?: boolean
  onAdd: (files: FileList | null) => void
  onRemove: (id: string) => void
}

export function LeadPhotosField({
  photos,
  photoError,
  canAddMore,
  disabled = false,
  onAdd,
  onRemove,
}: LeadPhotosFieldProps) {
  const fileInputId = useId()

  return (
    <div className={styles.photos}>
      <div className={styles.photosHead}>
        <span className={styles.photosLabel} id={`${fileInputId}-label`}>
          Фото задачи (необязательно)
        </span>
        {photos.length > 0 ? (
          <span className={styles.photosCount}>
            {photos.length} / {LEAD_PHOTO_MAX_COUNT}
          </span>
        ) : null}
      </div>

      {photos.length > 0 ? (
        <ul className={styles.previewGrid} aria-label="Выбранные фото">
          {photos.map((item) => (
            <li key={item.id} className={styles.previewItem}>
              {item.url ? (
                <img
                  className={styles.previewImage}
                  src={item.url}
                  alt={item.file.name}
                />
              ) : (
                <span className={styles.previewFallback}>
                  <span className={styles.previewFallbackIcon} aria-hidden="true">
                    ⌗
                  </span>
                  HEIC
                </span>
              )}
              <span className={styles.previewName} title={item.file.name}>
                {item.file.name}
              </span>
              <button
                type="button"
                className={styles.previewRemove}
                aria-label={`Удалить ${item.file.name}`}
                onClick={() => onRemove(item.id)}
              >
                <span aria-hidden="true">×</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      {canAddMore ? (
        <label className={styles.dropzone} htmlFor={fileInputId}>
          <input
            id={fileInputId}
            className={styles.fileInput}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.jpg,.jpeg,.png,.webp,.heic,.heif"
            multiple
            disabled={disabled}
            aria-labelledby={`${fileInputId}-label`}
            onChange={(event) => {
              onAdd(event.target.files)
              event.target.value = ''
            }}
          />
          <span className={styles.dropzoneIcon} aria-hidden="true">
            +
          </span>
          <span className={styles.dropzoneTitle}>
            {photos.length ? 'Добавить ещё фото' : 'Выбрать фото'}
          </span>
          <span className={styles.dropzoneMeta}>
            До {LEAD_PHOTO_MAX_COUNT} файлов · JPEG, PNG, WebP, HEIC · до 8 МБ
          </span>
        </label>
      ) : null}

      {photoError ? <p className={styles.photosError}>{photoError}</p> : null}
    </div>
  )
}
