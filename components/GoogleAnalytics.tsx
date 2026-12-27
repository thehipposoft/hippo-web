import Script from "next/script";

const GA_ID = "G-8JFFD0YM8L";

/**
 * Google Analytics 4 (gtag.js). Solo en producción: en `npm run dev` no carga, para no sumar
 * visitas propias (ni aperturas falsas de los resúmenes /wrapped) a las métricas reales.
 * Las navegaciones internas las registra GA solo ("cambios de página según el historial").
 */
export default function GoogleAnalytics() {
  if (process.env.NODE_ENV !== "production") return null;
  return (
    <>
      <Script strategy="afterInteractive" src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} />
      <Script
        id="gtag-init"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${GA_ID}');
          `,
        }}
      />
    </>
  );
}
