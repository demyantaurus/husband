'use client'

import {
  type Control,
  type FieldPath,
  type FieldValues,
  Controller,
} from 'react-hook-form'

import { BY_PHONE_PLACEHOLDER, formatByPhoneInput } from '@/shared/lib/phone-by'
import { cn } from '@/shared/lib/cn'

import styles from './PhoneField.module.css'

type PhoneFieldProps<T extends FieldValues> = {
  control: Control<T>
  name: FieldPath<T>
  label?: string
  error?: string
  className?: string
  disabled?: boolean
  required?: boolean
}

export function PhoneField<T extends FieldValues>({
  control,
  name,
  label = 'Телефон',
  error,
  className,
  disabled,
  required = false,
}: PhoneFieldProps<T>) {
  return (
    <label className={cn(styles.field, className)}>
      <span>
        {label}
        {required ? (
          <span className={styles.required} aria-hidden="true">
            {' '}
            *
          </span>
        ) : null}
      </span>
      <Controller
        control={control}
        name={name}
        render={({ field }) => (
          <input
            {...field}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            disabled={disabled}
            required={required}
            aria-required={required || undefined}
            placeholder={BY_PHONE_PLACEHOLDER}
            aria-invalid={Boolean(error)}
            value={field.value ?? ''}
            onChange={(event) => {
              field.onChange(formatByPhoneInput(event.target.value))
            }}
          />
        )}
      />
      {error ? <span className={styles.error}>{error}</span> : null}
    </label>
  )
}
