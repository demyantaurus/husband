import Script from 'next/script'

import { GaPageViews } from './GaPageViews'

export function Analytics() {
  const yandexId = process.env.NEXT_PUBLIC_YANDEX_METRIKA_ID?.trim()
  /** GA4 `G-…` or Google tag / GTM `GTM-…` from Google’s install snippet. */
  const googleTagId =
    process.env.NEXT_PUBLIC_GTM_ID?.trim() ||
    process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim()

  if (!yandexId && !googleTagId) return null

  return (
    <>
      {yandexId ? (
        <Script id="yandex-metrika" strategy="afterInteractive">{`
          (function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
          m[i].l=1*new Date();
          for (var j = 0; j < document.scripts.length; j++) {if (document.scripts[j].src === r) { return; }}
          k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)})
          (window, document, "script", "https://mc.yandex.ru/metrika/tag.js", "ym");
          ym(${JSON.stringify(yandexId)}, "init", { clickmap:true, trackLinks:true, accurateTrackBounce:true, webvisor:true });
        `}</Script>
      ) : null}

      {googleTagId ? (
        <>
          {/* Google tag (gtag.js) — supports G-… and GTM-… */}
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${googleTagId}`}
            strategy="afterInteractive"
          />
          <Script id="google-tag" strategy="afterInteractive">{`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', ${JSON.stringify(googleTagId)}, { send_page_view: false });
          `}</Script>
          <GaPageViews measurementId={googleTagId} />
        </>
      ) : null}
    </>
  )
}
