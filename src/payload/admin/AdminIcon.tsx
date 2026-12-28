import Image from 'next/image'
import React from 'react'

export function AdminIcon() {
  return (
    <Image
      unoptimized
      className="brigade-icon"
      src="/images/brand/logo.svg"
      alt=""
      title="Мастер на час"
      width={28}
      height={28}
    />
  )
}
