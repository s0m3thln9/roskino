'use client';

import Image from 'next/image';
import { usePathname } from 'next/navigation';
import Script from 'next/script';
import { useEffect, useState } from 'react';

const COUNTER_ID = 114807164;

type MetrikaWindow = Window & {
  ym?: (id: number, method: 'hit', url: string, options: { referer: string }) => void;
};

let lastPageUrl: string | undefined;

export function YandexMetrika() {
  const pathname = usePathname();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!ready) return;

    const url = window.location.href;
    if (url === lastPageUrl) return;

    const { ym } = window as MetrikaWindow;
    if (!ym) return;

    ym(COUNTER_ID, 'hit', url, { referer: lastPageUrl ?? document.referrer });
    lastPageUrl = url;
  }, [ready, pathname]);

  return (
    <>
      <Script id="yandex-metrika" strategy="afterInteractive" onReady={() => setReady(true)}>
        {`
          window.ym = window.ym || function () {
            (window.ym.a = window.ym.a || []).push(arguments);
          };
          window.ym.l = Date.now();

          const metrikaScript = document.createElement('script');
          metrikaScript.async = true;
          metrikaScript.src = 'https://mc.yandex.ru/metrika/tag.js?id=${COUNTER_ID}';
          document.head.appendChild(metrikaScript);

          window.ym(${COUNTER_ID}, 'init', {
            ssr: true,
            defer: true,
            webvisor: true,
            clickmap: true,
            ecommerce: 'dataLayer',
            accurateTrackBounce: true,
            trackLinks: true
          });
        `}
      </Script>
      <noscript>
        <Image
          src={`https://mc.yandex.ru/watch/${COUNTER_ID}`}
          alt=""
          width={1}
          height={1}
          unoptimized
          loading="eager"
          style={{ position: 'absolute', left: -9999 }}
        />
      </noscript>
    </>
  );
}
