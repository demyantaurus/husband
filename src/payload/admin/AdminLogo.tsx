import Image from 'next/image'
import React from 'react'

export function AdminLogo() {
  return (
    <span className="brigade-logo" aria-label="Мастер на час">
      <Image
        unoptimized
        className="brigade-logo__badge"
        src="/images/brand/logo.svg"
        alt=""
        width={38}
        height={38}
      />
      <span className="brigade-logo__text">
        <strong>Мастер на час</strong>
        <span>Кабинет бригады</span>
      </span>
    </span>
  )
}
