'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState, useSyncExternalStore, useTransition } from 'react'
import { useForm } from 'react-hook-form'

import {
  clearStoredPromo,
  emptyStored,
  readStoredPromo,
  subscribeStoredPromo,
} from '@/features/nail-promo'
import { cn } from '@/shared/lib/cn'
import { isValidByPhone, normalizeByPhone } from '@/shared/lib/phone-by'
import { useAntiBot } from '@/shared/lib/use-anti-bot'
import { Button } from '@/shared/ui/Button'
import { LegalConsent } from '@/shared/ui/LegalConsent'
import { PhoneField } from '@/shared/ui/PhoneField'
import { RunningPersonLoader } from '@/shared/ui/RunningPersonLoader'

import { submitLead } from '../api/submitLead'
import { leadFormSchema, type LeadFormValues } from '../model/schema'
import styles from './LeadForm.module.css'
import { LeadPhotosField } from './LeadPhotosField'
import { useLeadPhotos } from './useLeadPhotos'

type LeadFormProps = {
  serviceId?: string
  serviceTitle?: string
  sourcePage?: string
  className?: string
  compact?: boolean
  onSuccess?: () => void
}

function requiredFieldsReady(values: {
  name: string
  phone: string
  address: string
  message: string
  agree: boolean
}): boolean {
  return (
    values.name.trim().length >= 2 &&
    isValidByPhone(values.phone) &&
    values.address.trim().length >= 3 &&
    values.message.trim().length >= 5 &&
    values.agree === true
  )
}

export function LeadForm({
  serviceId,
  serviceTitle,
  sourcePage = '/',
  className,
  compact = false,
  onSuccess,
}: LeadFormProps) {
  const [pending, startTransition] = useTransition()
  const [serverError, setServerError] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  const { ready: challengeReady, take: takeChallenge, refresh: refreshChallenge } =
    useAntiBot()
  const {
    photos,
    photoError,
    addPhotos,
    removePhoto,
    clearPhotoError,
    clearPhotos,
    canAddMore,
  } = useLeadPhotos()

  const {
    register,
    handleSubmit,
    control,
    setValue,
    setError,
    watch,
    formState: { errors },
  } = useForm<LeadFormValues>({
    resolver: zodResolver(leadFormSchema),
    defaultValues: {
      name: '',
      phone: '+375',
      message: '',
      address: '',
      serviceId: serviceId || '',
      sourcePage,
      promoCode: '',
      website: '',
      agree: false,
    },
    mode: 'onBlur',
  })

  const storedPromo = useSyncExternalStore(
    subscribeStoredPromo,
    readStoredPromo,
    () => emptyStored,
  )
  const [nameValue, phoneValue, addressValue, messageValue, promoValue, agreeValue] = watch([
    'name',
    'phone',
    'address',
    'message',
    'promoCode',
    'agree',
  ])
  const canSubmit = requiredFieldsReady({
    name: nameValue,
    phone: phoneValue,
    address: addressValue,
    message: messageValue,
    agree: Boolean(agreeValue),
  })

  useEffect(() => {
    if (storedPromo.code) {
      setValue('promoCode', storedPromo.code)
    }
  }, [storedPromo.code, setValue])

  function onValid(values: LeadFormValues) {
    setServerError(null)
    clearPhotoError()

    startTransition(async () => {
      const formData = new FormData()
      formData.set('name', values.name)
      formData.set('phone', normalizeByPhone(values.phone) || values.phone)
      formData.set('message', values.message || '')
      formData.set('address', values.address || '')
      formData.set('serviceId', serviceId || values.serviceId || '')
      formData.set('sourcePage', sourcePage)
      formData.set('promoCode', values.promoCode || '')
      formData.set('website', values.website || '')
      formData.set('agree', values.agree ? 'true' : 'false')
      formData.set('challenge', await takeChallenge())

      for (const item of photos) {
        formData.append('photos', item.file)
      }

      const result = await submitLead(formData)

      if (!result.ok) {
        const promoErrors = result.fieldErrors?.promoCode
        if (promoErrors?.[0]) {
          setError('promoCode', { type: 'server', message: promoErrors[0] })
        }
        setServerError(result.error)
        void refreshChallenge()
        return
      }

      if (values.promoCode) {
        clearStoredPromo()
      }
      clearPhotos()
      setDone(true)
      onSuccess?.()
    })
  }

  if (done) {
    return (
      <div className={cn(styles.root, styles.success, className)} role="status">
        <p className={styles.successTitle}>Заявка отправлена</p>
        <p>Мы перезвоним в ближайшее время и уточним детали.</p>
      </div>
    )
  }

  return (
    <form
      onSubmit={handleSubmit(onValid)}
      className={cn(styles.root, compact && styles.compact, className)}
      noValidate
    >
      {serviceTitle ? (
        <p className={styles.serviceChip} role="status">
          Услуга: <strong>{serviceTitle}</strong>
        </p>
      ) : null}

      <div className={styles.row}>
        <label className={styles.field}>
          <span>
            Имя <span className={styles.required} aria-hidden="true">*</span>
          </span>
          <input
            {...register('name')}
            autoComplete="name"
            placeholder="Как к вам обращаться"
            required
            aria-required="true"
            aria-invalid={Boolean(errors.name)}
          />
          {errors.name ? <span className={styles.fieldError}>{errors.name.message}</span> : null}
        </label>
        <PhoneField
          control={control}
          name="phone"
          error={errors.phone?.message}
          disabled={pending}
          required
        />
      </div>

      <label className={styles.field}>
        <span>
          Адрес <span className={styles.required} aria-hidden="true">*</span>
        </span>
        <input
          {...register('address')}
          autoComplete="street-address"
          placeholder="Минск или Минский р-н, улица"
          required
          aria-required="true"
          aria-invalid={Boolean(errors.address)}
        />
        <span className={styles.hint}>
          Минск — от 50 руб.; район и поездка в магазин за материалами — по договорённости
        </span>
        {errors.address ? (
          <span className={styles.fieldError}>{errors.address.message}</span>
        ) : null}
      </label>

      <label className={styles.field}>
        <span>
          Комментарий <span className={styles.required} aria-hidden="true">*</span>
        </span>
        <textarea
          {...register('message')}
          rows={compact ? 2 : 3}
          placeholder="Что нужно сделать?"
          required
          aria-required="true"
          aria-invalid={Boolean(errors.message)}
        />
        {errors.message ? (
          <span className={styles.fieldError}>{errors.message.message}</span>
        ) : null}
      </label>

      <label className={styles.field}>
        <span>Промокод (необязательно)</span>
        <input
          {...register('promoCode')}
          autoComplete="off"
          placeholder="Например ТУК42"
          aria-invalid={Boolean(errors.promoCode)}
        />
        <span className={styles.hint}>
          {promoValue && storedPromo.discount
            ? `Скидка −${storedPromo.discount}% применится к заявке`
            : 'Забейте гвоздь молотком на главной — получите скидку'}
        </span>
        {errors.promoCode ? (
          <span className={styles.fieldError}>{errors.promoCode.message}</span>
        ) : null}
      </label>

      <LeadPhotosField
        photos={photos}
        photoError={photoError}
        canAddMore={canAddMore}
        disabled={pending}
        onAdd={addPhotos}
        onRemove={removePhoto}
      />

      <input
        className={styles.honeypot}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        {...register('website')}
      />

      <LegalConsent
        id="lead-legal-consent"
        registration={register('agree')}
        error={errors.agree?.message}
      />

      {serverError ? <p className={styles.error}>{serverError}</p> : null}

      <Button
        type="submit"
        disabled={pending || !canSubmit || !challengeReady}
        className={styles.submit}
        aria-disabled={pending || !canSubmit || !challengeReady}
      >
        {pending ? <RunningPersonLoader label="Отправляем заявку" /> : 'Оставить заявку'}
      </Button>
    </form>
  )
}
