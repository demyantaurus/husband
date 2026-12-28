import Image from 'next/image'
import React from 'react'

export function AdminLoginIntro() {
  return (
    <div className="brigade-login">
      <Image
        unoptimized
        className="brigade-login__mark"
        src="/images/brand/logo.svg"
        alt=""
        width={48}
        height={48}
      />
      <h1 className="brigade-login__title">Мастер на час</h1>
      <p className="brigade-login__lead">
        Заявки, услуги, отзывы и контент сайта — в одном кабинете.
      </p>
    </div>
  )
}
