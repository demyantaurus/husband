'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState, useSyncExternalStore, useTransition } from 'react'
import { useForm } from 'react-hook-form'

import { CONTACT_METHODS, type ContactMethod } from '@/entities/lead/model/contactMethod'
import {
  clearStoredPromo,
  emptyStored,
  readStoredPromo,
  hasClaimedPromo,
  subscribeStoredPromo,
} from '@/features/nail-promo'
import { formatMinOrder } from '@/shared/config/pricing'
import { cn } from '@/shared/lib/cn'
import { isValidByPhone, normalizeByPhone } from '@/shared/lib/phone-by'
import { isPwaMode, PWA_DISCOUNT_PERCENT, subscribePwaMode } from '@/shared/lib/pwa'
import { useAntiBot } from '@/shared/lib/use-anti-bot'
import { Button } from '@/shared/ui/Button'
import { LegalConsent } from '@/shared/ui/LegalConsent'
import { PhoneField } from '@/shared/ui/PhoneField'
import { RunningPersonLoader } from '@/shared/ui/RunningPersonLoader'

import { submitLead } from '../api/submitLead'
import { isValidContactEmail, leadFormSchema, type LeadFormValues } from '../model/schema'
import styles from './LeadForm.module.css'
import { LeadPhotosField } from './LeadPhotosField'
import { useLeadModal } from './LeadProvider'
import { useLeadPhotos } from './useLeadPhotos'

type LeadFormProps = {
  serviceId?: string
  serviceTitle?: string
  sourcePage?: string
  className?: string
  compact?: boolean
  onSuccess?: () => void
}

const SUCCESS_COPY: Record<ContactMethod, string> = {
  phone: 'Мы перезвоним в ближайшее время и уточним детали.',
  email: 'Мы напишем вам на почту в ближайшее время и уточним детали.',
  viber: 'Мы напишем вам в Viber в ближайшее время и уточним детали.',
  telegram: 'Мы напишем вам в Telegram в ближайшее время и уточним детали.',
}

function requiredFieldsReady(values: {
  name: string
  phone: string
  contactMethod: ContactMethod
  email: string
  address: string
  message: string
  agree: boolean
}): boolean {
  return (
    values.name.trim().length >= 2 &&
    isValidByPhone(values.phone) &&
    (values.contactMethod !== 'email' || isValidContactEmail(values.email)) &&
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
  const { minOrderPrice } = useLeadModal()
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
      contactMethod: 'phone',
      email: '',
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
  const promoClaimed = useSyncExternalStore(subscribeStoredPromo, hasClaimedPromo, () => false)
  const fromPwa = useSyncExternalStore(subscribePwaMode, isPwaMode, () => false)
  const [
    nameValue,
    phoneValue,
    contactMethodValue,
    emailValue,
    addressValue,
    messageValue,
    promoValue,
    agreeValue,
  ] = watch([
    'name',
    'phone',
    'contactMethod',
    'email',
    'address',
    'message',
    'promoCode',
    'agree',
  ])
  const canSubmit = requiredFieldsReady({
    name: nameValue,
    phone: phoneValue,
    contactMethod: contactMethodValue,
    email: emailValue || '',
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

    if (!navigator.onLine) {
      setServerError('Нет интернета. Подключитесь к сети или позвоните мастеру.')
      return
    }

    startTransition(async () => {
      const formData = new FormData()
      formData.set('name', values.name)
      formData.set('phone', normalizeByPhone(values.phone) || values.phone)
      formData.set('contactMethod', values.contactMethod)
      formData.set('email', values.contactMethod === 'email' ? values.email || '' : '')
      formData.set('message', values.message || '')
      formData.set('address', values.address || '')
      formData.set('serviceId', serviceId || values.serviceId || '')
      formData.set('sourcePage', sourcePage)
      formData.set('promoCode', values.promoCode || '')
      formData.set('pwa', isPwaMode() ? '1' : '0')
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
        const emailErrors = result.fieldErrors?.email
        if (emailErrors?.[0]) {
          setError('email', { type: 'server', message: emailErrors[0] })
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
        <p>{SUCCESS_COPY[contactMethodValue]}</p>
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

      {fromPwa ? (
        <p className={styles.serviceChip}>
          Скидка <strong>−{PWA_DISCOUNT_PERCENT}%</strong> за заказ из приложения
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

      <fieldset className={styles.contactMethod} disabled={pending}>
        <legend className={styles.contactLegend}>Как с вами связаться?</legend>
        <div className={styles.contactOptions}>
          {CONTACT_METHODS.map((method) => (
            <label key={method.value} className={styles.contactOption}>
              <input
                type="radio"
                value={method.value}
                className={styles.contactInput}
                {...register('contactMethod')}
              />
              <span className={styles.contactChip}>{method.label}</span>
            </label>
          ))}
        </div>
        {contactMethodValue === 'viber' || contactMethodValue === 'telegram' ? (
          <span className={styles.hint}>
            Напишем в {contactMethodValue === 'viber' ? 'Viber' : 'Telegram'} по указанному
            номеру телефона
          </span>
        ) : null}
      </fieldset>

      {contactMethodValue === 'email' ? (
        <label className={styles.field}>
          <span>
            Почта <span className={styles.required} aria-hidden="true">*</span>
          </span>
          <input
            {...register('email')}
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="name@example.com"
            maxLength={120}
            required
            aria-required="true"
            aria-invalid={Boolean(errors.email)}
          />
          {errors.email ? (
            <span className={styles.fieldError}>{errors.email.message}</span>
          ) : null}
        </label>
      ) : null}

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
          Минск — от {formatMinOrder(minOrderPrice)} руб.; район и поездка в магазин за материалами — по договорённости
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
        {promoValue && storedPromo.discount ? (
          <span className={styles.hint}>Скидка −{storedPromo.discount}% применится к заявке</span>
        ) : promoClaimed ? null : (
          <span className={styles.hint}>Забейте гвоздь молотком на главной — получите скидку</span>
        )}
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
