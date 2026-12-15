'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useState, useTransition } from 'react'
import { useForm } from 'react-hook-form'

import { cn } from '@/shared/lib/cn'
import { useAntiBot } from '@/shared/lib/use-anti-bot'
import { Button } from '@/shared/ui/Button'
import { LegalConsent } from '@/shared/ui/LegalConsent'
import { PhoneField } from '@/shared/ui/PhoneField'
import { RunningPersonLoader } from '@/shared/ui/RunningPersonLoader'

import { submitReview } from '../api/submitReview'
import { reviewFormSchema, type ReviewFormValues } from '../model/schema'
import styles from './ReviewForm.module.css'

const RATING_OPTIONS = [5, 4, 3, 2, 1] as const

type ReviewFormProps = {
  sourcePage?: string
  className?: string
}

export function ReviewForm({ sourcePage = '/reviews', className }: ReviewFormProps) {
  const [pending, startTransition] = useTransition()
  const [serverError, setServerError] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  const { ready: challengeReady, take: takeChallenge, refresh: refreshChallenge } =
    useAntiBot()

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewFormSchema),
    defaultValues: {
      authorName: '',
      phone: '+375',
      location: '',
      text: '',
      rating: 5,
      sourcePage,
      website: '',
      agree: false,
    },
    mode: 'onBlur',
  })

  const rating = watch('rating')
  const agree = watch('agree')

  function onValid(values: ReviewFormValues) {
    setServerError(null)
    startTransition(async () => {
      const result = await submitReview({
        authorName: values.authorName,
        phone: values.phone,
        location: values.location,
        text: values.text,
        rating: values.rating,
        sourcePage,
        website: values.website,
        agree: values.agree,
        challenge: await takeChallenge(),
      })

      if (!result.ok) {
        setServerError(result.error)
        void refreshChallenge()
        return
      }

      setDone(true)
    })
  }

  if (done) {
    return (
      <div className={cn(styles.root, styles.success, className)} role="status">
        <p className={styles.successTitle}>Спасибо за отзыв</p>
        <p>Мы проверим его и опубликуем после модерации.</p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(onValid)} className={cn(styles.root, className)} noValidate>
      <div className={styles.row}>
        <label className={styles.field}>
          <span>Имя</span>
          <input
            {...register('authorName')}
            autoComplete="name"
            placeholder="Как вас зовут"
            aria-invalid={Boolean(errors.authorName)}
          />
          {errors.authorName ? (
            <span className={styles.fieldError}>{errors.authorName.message}</span>
          ) : null}
        </label>
        <PhoneField
          control={control}
          name="phone"
          error={errors.phone?.message}
          disabled={pending}
        />
      </div>

      <label className={styles.field}>
        <span>Район (необязательно)</span>
        <input
          {...register('location')}
          autoComplete="address-level2"
          placeholder="Район Минска или Минский р-н"
          aria-invalid={Boolean(errors.location)}
        />
        {errors.location ? (
          <span className={styles.fieldError}>{errors.location.message}</span>
        ) : null}
      </label>

      <div className={styles.ratingField}>
        <span className={styles.ratingTitle} id="review-rating-label">
          Оценка
        </span>
        <div className={styles.rating} role="radiogroup" aria-labelledby="review-rating-label">
          {RATING_OPTIONS.map((value) => {
            const selected = Number(rating) === value
            return (
              <label
                key={value}
                className={styles.ratingLabel}
                data-selected={selected || undefined}
              >
                <input
                  type="radio"
                  name="rating"
                  value={value}
                  checked={selected}
                  onChange={() => setValue('rating', value, { shouldValidate: true })}
                />
                <span className={styles.ratingValue} aria-hidden="true">
                  {value}
                </span>
                <span className={styles.ratingStar} aria-hidden="true">
                  ★
                </span>
                <span className={styles.srOnly}>{value} из 5</span>
              </label>
            )
          })}
        </div>
        {errors.rating ? <span className={styles.fieldError}>{errors.rating.message}</span> : null}
      </div>

      <label className={styles.field}>
        <span>Ваш отзыв</span>
        <textarea
          {...register('text')}
          rows={4}
          placeholder="Что сделал мастер и как всё прошло?"
          aria-invalid={Boolean(errors.text)}
        />
        {errors.text ? <span className={styles.fieldError}>{errors.text.message}</span> : null}
      </label>

      <input
        className={styles.honeypot}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        {...register('website')}
      />

      <p className={styles.hint}>
        Отзыв принимают только по номеру, с которого уже оставляли заявку. После проверки
        опубликуем на сайте.
      </p>

      <LegalConsent
        id="review-legal-consent"
        registration={register('agree')}
        error={errors.agree?.message}
      />

      {serverError ? (
        <p className={styles.error} role="alert">
          {serverError}
        </p>
      ) : null}

      <Button
        type="submit"
        disabled={pending || !agree || !challengeReady}
        className={styles.submit}
        aria-disabled={pending || !agree || !challengeReady}
      >
        {pending ? <RunningPersonLoader label="Отправляем отзыв" /> : 'Отправить отзыв'}
      </Button>
    </form>
  )
}
