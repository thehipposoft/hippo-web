'use client';

import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import gsap from 'gsap';
import { COPY } from '@/lib/wrapped/copy';
import type { WrappedData } from '@/lib/wrapped/types';
import Image from 'next/image';
import HippoLogo from './HippoLogo';
import { IRREGULAR_MASK } from '@/lib/shapes';

const CTA_URL = 'https://wa.me/61414286242';

// ── Estilos (Tailwind). `short:` = pantallas bajas en mobile (app/globals.css) ─────────────────
// Los valores que salen de los datos (alturas, anchos, posiciones) entran como custom properties.
// Crema (#f4f4ee): fondo de ciudades/tarjeta final y texto del gráfico anual
const CREAM = '#f4f4ee';
const GRAD = 'bg-[linear-gradient(155deg,#0f79ad_0%,#6d97c8_32%,#cdb0d6_66%,#ee9c9c_100%)]';
const H = 'm-0 mb-[.4em] font-display text-[clamp(30px,8.2vw,52px)] font-bold leading-[1.05] tracking-[-.01em] text-balance min-[820px]:text-[clamp(34px,4.2vw,52px)] short:text-[clamp(24px,7vw,34px)]';
const P = 'm-0 max-w-[36ch] text-pretty min-[820px]:text-[19px] short:text-[16px] short:leading-[1.4]';
const BIG = 'mb-[.12em] font-display text-[clamp(80px,min(23vw,20vh),150px)] font-bold leading-[.9] tracking-[-.04em] tabular-nums short:text-[clamp(64px,14vh,96px)]';
const TEXT = 'max-w-[36rem]';
const VISUAL = 'relative size-full min-[820px]:h-[min(100%,620px)]';
const FILL = 'absolute inset-0 block size-full';
const SLIDE = 'relative grid h-full flex-[0_0_100%] snap-start snap-always gap-x-[5vw] gap-y-[clamp(16px,3vh,32px)] overflow-hidden px-(--gx) pb-[84px] pt-16 min-[820px]:pb-24 min-[820px]:pt-[88px] short:gap-[14px] short:pb-[76px] short:pt-10';
// Grilla de cada pantalla: texto + visual (split), solo texto, centrada o la intro
const LAYOUT = {
  split: 'grid-rows-[auto_minmax(0,1fr)] min-[820px]:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] min-[820px]:grid-rows-[minmax(0,1fr)] min-[820px]:items-center',
  solo: 'grid-rows-[minmax(0,1fr)] items-center min-[820px]:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]',
  center: 'grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)] place-items-center',
  intro: 'grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)]', // contenido en absoluto sobre la grilla de líneas
} as const;
// Líneas de la intro (mismo lenguaje que el inicio y las secciones de la web). Mobile: marco a los
// costados y franja del título (30–70%). Desktop: franja del título (30–60%) y una vertical que la
// separa de los recuadros de colores.
const INTRO_LINES = [
  'inset-y-0 left-[5.5%] w-px origin-top min-[820px]:hidden',
  'inset-y-0 left-[94.5%] w-px origin-bottom min-[820px]:hidden',
  'left-[5.5%] right-[5.5%] top-[30%] h-px origin-left min-[820px]:hidden',
  'left-[5.5%] right-[5.5%] top-[70%] h-px origin-right min-[820px]:hidden',
  'hidden inset-y-0 left-[5.5%] w-px origin-top min-[820px]:block',
  'hidden inset-y-0 left-[63%] w-px origin-bottom min-[820px]:block',
  'hidden left-[5.5%] right-0 top-[30%] h-px origin-left min-[820px]:block',
  'hidden left-[5.5%] right-0 top-[60%] h-px origin-right min-[820px]:block',
];
// Paleta de la marca con la forma irregular de los recuadros del sitio (como en About)
const SWATCHES = [
  'bg-brand-blue',
  'bg-brand-darkblue',
  'bg-brand-pink',
  'bg-brand-darkpink',
  'bg-brand-orange',
  'bg-brand-darkorange',
  'bg-brand-green',
  'bg-brand-darkgreen',
];
const longestWord = (text: string) => Math.max(...text.split(/\s+/).map((w) => w.length), 4);
const CITY_LABEL = { right: 'left-[calc(100%+8px)]', left: 'right-[calc(100%+8px)]', below: 'top-[calc(100%+8px)]' } as const;

/** `cls`: fondo y color de texto. `ink`: color de la barra de progreso y la navegación (lo aplica el efecto). */
type Slide = { id: string; cls: string; ink?: string; layout: keyof typeof LAYOUT; body: ReactNode };

const cx = (...a: (string | false | undefined)[]) => a.filter(Boolean).join(' ');
// Si gtag.js todavía no cargó, el evento queda en dataLayer y se envía cuando cargue
const track = (event: string, client: string) => {
  const w = window as unknown as { gtag?: (...a: unknown[]) => void; dataLayer?: unknown[] };
  if (w.gtag) return w.gtag('event', event, { client });
  w.dataLayer = w.dataLayer || [];
  const queue = w.dataLayer;
  // gtag.js espera el objeto `arguments` (no un array), igual que el snippet oficial
  // eslint-disable-next-line prefer-rest-params
  (function gtag() { queue.push(arguments); } as (...a: unknown[]) => void)('event', event, { client });
};

/** Semanas desde julio en las que el año actual superó al anterior. */
function secondHalf(now: number[], prev?: number[]) {
  if (!prev) return null;
  const from = 26, total = Math.min(now.length, prev.length) - from;
  if (total < 8) return null;
  let won = 0;
  for (let i = from; i < from + total; i++) if (now[i] > prev[i]) won++;
  return won / total >= 0.7 ? { won, total } : null; // si no fue claramente mejor, no se presume
}

function buildSlides(d: WrappedData): Slide[] {
  const t = COPY[d.lang];
  const num = (n: number, digits = 0) =>
    new Intl.NumberFormat(d.lang, { useGrouping: 'always', minimumFractionDigits: digits, maximumFractionDigits: digits } as unknown as Intl.NumberFormatOptions).format(n);
  const out: Slide[] = [];

  out.push({
    id: 'intro', cls: 'bg-white', layout: 'intro',
    body: (
      <>
        {/* Grilla de líneas como en el inicio de la web; se dibujan al entrar ([data-line]) */}
        <div aria-hidden className="pointer-events-none absolute inset-0">
          {INTRO_LINES.map((line) => <span key={line} data-line={line.includes('w-px') ? 'v' : 'h'} className={cx('absolute bg-brand-blue/45', line)} />)}
        </div>
        <div className="absolute left-[calc(5.5%+1.25rem)] right-[calc(5.5%+1.25rem)] top-[30%] flex h-[40%] flex-col justify-center min-[820px]:left-[7.5%] min-[820px]:right-auto min-[820px]:h-[30%] min-[820px]:max-w-[54%]">
          <h1 data-a="" className="m-0 font-display text-[min(13vw,var(--fm))] font-bold uppercase leading-[.9] text-brand-darkblue min-[820px]:text-[min(7.5rem,var(--fd))]"
            style={{ '--fm': `${(82 / (0.74 * longestWord(d.client))).toFixed(2)}vw`, '--fd': `${(52 / (0.74 * longestWord(d.client))).toFixed(2)}vw` } as CSSProperties}>
            {d.client}
          </h1>
          {/* Mobile: justo debajo del nombre. Desktop: en la franja siguiente. Una frase por renglón */}
          <p data-a="" className="m-0 mt-4 text-[17px] leading-[1.4] text-brand-darkblue/80 min-[820px]:absolute min-[820px]:left-0 min-[820px]:top-[calc(100%+1.5rem)] min-[820px]:mt-0 min-[820px]:whitespace-nowrap min-[820px]:text-[19px]">
            {t.intro.split(/(?<=[.!?])\s+/).map((line) => <span key={line} className="block">{line}</span>)}
          </p>
        </div>
        <ul aria-hidden className="absolute left-[calc(5.5%+1.25rem)] top-[calc(70%+1.5rem)] m-0 flex list-none gap-[1.5vw] p-0 min-[820px]:left-[calc(63%+2rem)] min-[820px]:top-[calc(60%+1.75rem)] min-[820px]:gap-[clamp(0.3rem,0.6vw,0.7rem)]">
          {SWATCHES.map((color) => <li key={color} data-tile="" className={cx('size-[5vw] min-[820px]:size-[clamp(1rem,1.6vw,1.75rem)]', IRREGULAR_MASK, color)} />)}
        </ul>
        {/* Año grande, apoyado sobre la línea del 30% (crece hacia arriba, sin tocar el nombre) */}
        <span data-a="" className="absolute bottom-[calc(70%+0.5rem)] right-[calc(5.5%+1.25rem)] font-display text-[22vw] font-bold leading-[.8] tracking-[-.03em] text-brand-blue min-[820px]:bottom-[calc(70%+1rem)] min-[820px]:right-[calc(37%+1.5rem)] min-[820px]:text-[clamp(4rem,10vw,10rem)]">{d.year}</span>
      </>
    ),
  });

  out.push({
    id: 'people', cls: 'bg-brand-blue', layout: 'split',
    body: (
      <>
        <div className={TEXT}>
          <div data-a="" data-n={d.people.count} className={BIG}>{num(d.people.count)}</div>
          <h2 data-a="" className={H}>{t.people(d.people.where)}</h2>
          {d.people.count <= 4000 && <p data-a="" className={P}>{t.perDot}</p>}
        </div>
        <div className={VISUAL}><canvas data-dots={Math.min(d.people.count, 4000)} aria-hidden="true" className={FILL} /></div>
      </>
    ),
  });

  if (d.countries?.list.length) {
    const { total, count, list } = d.countries;
    const rest = total - list.reduce((sum, c) => sum + c.users, 0);
    const rows = [...list, ...(count > list.length && rest > 0 ? [{ name: t.countriesOther(count - list.length), users: rest, other: true }] : [])];
    const top = list[0];
    const tenths = Math.round((top.users / total) * 10);
    out.push({
      id: 'countries', cls: 'bg-brand-orange text-brand-darkorange', ink: '#4e0119', layout: 'split',
      body: (
        <>
          <div className={TEXT}>
            <div data-a="" data-n={total} className={BIG}>{num(total)}</div>
            <h2 data-a="" className={H}>{t.countriesTitle(count)}</h2>
            <p data-a="" className={P}>{tenths >= 5 ? t.countriesHome(top.name, tenths) : t.countriesTop(top.name)}</p>
          </div>
          <div className={cx(VISUAL, 'flex flex-col justify-center gap-[clamp(6px,1.2vh,12px)]')}>
            {rows.map((c, i) => (
              <div key={c.name} className="grid grid-cols-[minmax(0,10rem)_minmax(0,1fr)] items-center gap-3 short:grid-cols-[minmax(0,7.5rem)_minmax(0,1fr)]">
                <span data-late="" className={cx('truncate text-right font-semibold', 'other' in c && 'font-medium opacity-80')}>{c.name}</span>
                <div className="flex items-center gap-2.5">
                  <i data-side="" className={cx('block h-[clamp(26px,4.6vh,44px)] w-(--w) min-w-1.5 rounded-tr-[16px]', i === 0 ? 'bg-brand-darkorange' : 'other' in c ? 'border-2 border-dashed border-brand-darkorange/50' : 'bg-white/50')} style={{ '--w': `${(c.users / top.users) * 80}%` } as CSSProperties} />
                  <b data-late="" className="font-display text-[clamp(16px,1.8vw,22px)] font-bold leading-none">{num(c.users)}</b>
                </div>
              </div>
            ))}
          </div>
        </>
      ),
    });
  }

  if (d.weeks) {
    const h = secondHalf(d.weeks.now, d.weeks.prev);
    out.push({
      id: 'year', cls: 'bg-brand-darkblue text-[#f4f4ee]', ink: CREAM, layout: 'split',
      body: (
        <>
          <div className={TEXT}>
            <h2 data-a="" className={H}>{h ? t.halfTitle : t.yearTitle}</h2>
            <p data-a="" className={P}>{h ? t.half(h.won, h.total, d.year - 1) : t.yearText}</p>
          </div>
          <div className={VISUAL}><svg data-chart="" className={FILL} role="img" aria-label={t.axis} /></div>
        </>
      ),
    });
  }

  if (d.peak) {
    const day = new Intl.DateTimeFormat(d.lang, { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(`${d.peak.date}T00:00:00Z`));
    out.push({
      id: 'peak', cls: 'bg-brand-orange text-brand-darkorange', ink: '#4e0119', layout: 'split',
      body: (
        <>
          <div className={TEXT}>
            <h2 data-a="" className={H}>{t.peakTitle(day)}</h2>
            <p data-a="" className={P}>{t.peakText(num(d.peak.views), Math.floor(d.peak.views / d.peak.normal))}</p>
          </div>
          <div className={cx(VISUAL, 'flex items-end gap-4')}>
            <div data-up="" className="relative h-(--h) flex-[.6] rounded-tl-xl bg-brand-darkorange text-brand-darkorange" style={{ '--h': `${(d.peak.normal / d.peak.views) * 100}%` } as CSSProperties}>
              <b className="absolute bottom-[calc(100%+28px)] left-0 font-display text-[36px] font-bold leading-none tracking-[-.04em]">{num(d.peak.normal)}</b>
              <span className="absolute bottom-[calc(100%+6px)] left-0 whitespace-nowrap">{t.normal}</span>
            </div>
            <div data-up="" className="relative h-full flex-1 rounded-tl-[32px] bg-brand-darkorange text-white">
              <b data-n={d.peak.views} className="absolute left-6 top-7 font-display text-[clamp(52px,14vw,120px)] font-bold leading-none tracking-[-.04em]">{num(d.peak.views)}</b>
              <span className="absolute bottom-[22px] left-[26px]">{day}</span>
            </div>
          </div>
        </>
      ),
    });
  }

  if (d.pages?.length) {
    const top = d.pages[0];
    out.push({
      id: 'pages', cls: 'bg-brand-pink', layout: 'split',
      body: (
        <>
          <div className={TEXT}>
            <h2 data-a="" className={H}>{t.pagesTitle(top.name)}</h2>
            <p data-a="" className={P}>{t.pagesText(top.name, num(top.perPerson, 1))}</p>
          </div>
          <div className={cx(VISUAL, 'flex flex-col justify-center gap-[clamp(8px,1.8vh,18px)]')}>
            {d.pages.map((p, i) => (
              <div key={p.name} className="flex items-center gap-3">
                <i data-side="" className={cx('flex h-[clamp(40px,7.6vh,72px)] w-(--w) min-w-max items-center whitespace-nowrap rounded-tr-[22px] px-3.5 font-semibold not-italic', i === 0 ? 'bg-brand-darkblue text-white' : 'bg-white/50')} style={{ '--w': `${(p.perPerson / top.perPerson) * 78}%` } as CSSProperties}>{p.name}</i>
                <b data-late="" className="font-display text-[26px] font-bold leading-none">{num(p.perPerson, 1)}</b>
              </div>
            ))}
          </div>
        </>
      ),
    });
  }

  if (d.cities?.length) {
    const xs = d.cities.map((p) => p.lon), ys = d.cities.map((p) => p.lat);
    const pos = (v: number, all: number[]) => {
      const lo = Math.min(...all), span = Math.max(...all) - lo;
      return span ? (v - lo) / span : 0.5;
    };
    const max = Math.max(...d.cities.map((p) => p.users));
    const fills = ['orange', 'blue', 'pink', 'darkpink', 'darkblue'];
    const first = d.cities.reduce((a, b) => (b.users > a.users ? b : a));
    out.push({
      id: 'cities', cls: 'bg-[#f4f4ee]', layout: 'split',
      body: (
        <>
          <div className={TEXT}><h2 data-a="" className={H}>{t.citiesTitle}</h2><p data-a="" className={P}>{t.citiesText(first.name)}</p></div>
          <div className={cx(VISUAL, '[container-type:size]')}>
            {d.cities.map((p, i) => {
              const x = pos(p.lon, xs), fill = fills[i % fills.length];
              return (
                <div key={p.name} data-pop=""
                  className="absolute left-(--x) top-(--y) grid aspect-square w-[calc(var(--r)*1cqmin)] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-(--c) font-display text-[clamp(14px,4.6cqmin,28px)] font-bold leading-none text-(--k)"
                  style={{
                    '--r': Math.max(10, Math.sqrt(p.users / max) * 19).toFixed(1), '--c': `var(--color-brand-${fill})`,
                    '--k': fill === 'blue' || fill === 'pink' ? '#283750' : '#fff',
                    '--x': `${(28 + x * 56).toFixed(1)}%`, '--y': `${(90 - pos(p.lat, ys) * 78).toFixed(1)}%`,
                  } as CSSProperties}>
                  {num(p.users)}
                  <span className={cx('absolute whitespace-nowrap font-[family-name:var(--font-instrument)] text-base font-semibold leading-none text-brand-darkblue', CITY_LABEL[p.label ?? (x > 0.65 ? 'left' : 'right')])}>{p.name}</span>
                </div>
              );
            })}
          </div>
        </>
      ),
    });
  }

  if (d.search) {
    const ai = d.search.ai ?? 0;
    out.push({
      id: 'search', cls: 'bg-brand-darkpink text-white', ink: '#fff', layout: ai > 1 ? 'split' : 'solo',
      body: (
        <>
          <div className={TEXT}>
            <div data-a="" data-n={d.search.visits} className={BIG}>{num(d.search.visits)}</div>
            <h2 data-a="" className={H}>{t.searchTitle}</h2>
            <p data-a="" className={P}>{t.searchText}</p>
          </div>
          {ai > 1 && (
            <div data-panel="" className="relative -mr-(--gx) flex flex-col justify-end gap-4 self-end rounded-tl-[44px] bg-brand-green p-[clamp(24px,4vw,48px)] text-brand-darkblue short:gap-2.5 short:px-6 short:py-[18px]">
              <div className="flex max-w-[360px] flex-wrap gap-[7px] short:gap-1.5" aria-hidden="true">{Array.from({ length: Math.min(ai, 32) }, (_, i) => <i key={i} data-chip="" className="size-[30px] rounded-[9px_9px_9px_0] bg-brand-darkblue short:size-[22px]" />)}</div>
              <strong data-a="" className="max-w-[18ch] font-display text-[clamp(24px,5vw,38px)] font-bold leading-[1.1] text-balance">{t.ai(ai)}</strong>
              <p data-a="" className={P}>{t.aiText}</p>
            </div>
          )}
        </>
      ),
    });
  }

  out.push({
    id: 'share', cls: GRAD, layout: 'center',
    body: (
      <div data-a="" className="flex aspect-[4/5] max-h-full w-[min(100%,400px)] flex-col rounded-tl-[56px] bg-[#f4f4ee] px-7 pb-[26px] pt-8">
        <h2 className="m-0 font-display text-[clamp(30px,8.6vw,40px)] font-bold leading-[1.05] tracking-[-.01em] text-balance">{t.share(d.client, d.year)}</h2>
        {/* Números en una columna del ancho del más largo y textos alineados en la segunda */}
        <dl className="my-auto grid grid-cols-[max-content_minmax(0,1fr)] gap-x-4 gap-y-[clamp(8px,1.6vh,14px)]">
          {d.share.map((r) => (
            <div key={r.label} className="col-span-2 grid grid-cols-subgrid items-center">
              <dt className="order-2 text-[15px] leading-[1.25]">{r.label}</dt>
              <dd className="m-0 text-right font-display text-[28px] font-bold leading-none tabular-nums">{r.value}</dd>
            </div>
          ))}
        </dl>
        <HippoLogo className="mr-auto h-7 w-[92px]" />
      </div>
    ),
  });

  out.push({
    id: 'idea', cls: 'bg-brand-green', layout: d.idea.query && d.idea.position ? 'split' : 'solo',
    body: (
      <>
        <div className={TEXT}>
          <h2 data-a="" className={H}>{d.idea.title}</h2>
          <p data-a="" className={P}>{d.idea.text}</p>
        </div>
        {d.idea.query && d.idea.position && (
          <div className={cx(VISUAL, 'flex flex-col justify-center')}>
            <div data-a="" className="-mr-(--gx) rounded-tl-[44px] bg-white p-[clamp(22px,4vw,40px)] short:px-5 short:py-4">
              <div className="max-w-[360px] rounded-[40px] border-2 border-current px-5 py-3 text-[19px] font-semibold short:px-4 short:py-[7px] short:text-[17px]">{d.idea.query}</div>
              <div className="mb-1.5 mt-[22px] font-display text-[clamp(44px,11vw,80px)] font-bold leading-none tracking-[-.03em] short:mb-1 short:mt-3 short:text-[38px]">{t.rank} {num(d.idea.position)}</div>
              <p className={P}>{t.position(d.year)}</p>
            </div>
          </div>
        )}
      </>
    ),
  });

  // Cierre: mismo lenguaje que la portada (blanco y recuadros de la marca) y el botón de contacto
  out.push({
    id: 'thanks', cls: 'bg-white', layout: 'center',
    body: (
      /* Texto y personaje juntos y centrados. Mobile: en columna, todo centrado */
      <div className="flex size-full flex-col items-center justify-center gap-[clamp(16px,3vh,32px)] min-[820px]:flex-row min-[820px]:gap-[6vw]">
        <div className={cx(TEXT, 'flex flex-col items-center text-center text-brand-darkblue min-[820px]:items-start min-[820px]:text-left')}>
          <ul aria-hidden className="m-0 mb-8 flex list-none gap-[clamp(0.3rem,1.5vw,0.7rem)] p-0 short:mb-4">
            {SWATCHES.map((color) => <li key={color} data-tile="" className={cx('size-[clamp(1rem,5vw,1.75rem)]', IRREGULAR_MASK, color)} />)}
          </ul>
          <h2 data-a="" className="m-0 font-display text-[clamp(38px,10vw,84px)] font-bold leading-[.95] tracking-[-.02em] text-balance short:text-[36px]">{t.thanksTitle}</h2>
          <p data-a="" className="m-0 mt-6 text-[clamp(17px,2.2vw,21px)] leading-[1.45] text-brand-darkblue/80 short:mt-4">
            {t.thanksText(d.year + 1).map((line) => <span key={line} className="block">{line}</span>)}
          </p>
          {/* Misma forma que los botones de la web (FORM_BUTTON del formulario de contacto), en azul oscuro */}
          <div data-a="" className="mt-9 flex flex-col items-center gap-4 min-[820px]:items-start short:mt-5 short:gap-3">
            <a href={CTA_URL} target="_blank" rel="noopener" onClick={() => track('wrapped_cta', d.client)} className={BUTTON}>
              {t.cta(d.year + 1)}
            </a>
            <a href={homeUrl(d.lang)} onClick={() => track('wrapped_home', d.client)} className={BUTTON}>
              {t.site}
            </a>
          </div>
        </div>
        {/* El personaje de Hippo, como en el cierre de "Nosotros" */}
        <div data-pop="" className="flex min-h-0 shrink justify-center">
          <Image src="/assets/images/hippo-personaje.svg" alt="" width={314} height={508} className="h-[clamp(110px,22vh,190px)] w-auto -scale-x-100 object-contain min-[820px]:h-[min(34rem,62vh)]" />
        </div>
      </div>
    ),
  });

  return out;
}

const BUTTON = 'inline-flex min-h-14 items-center rounded-full border-2 border-brand-darkblue bg-white px-8 font-display text-lg font-bold text-brand-darkblue no-underline shadow-[2px_4px_0_0_var(--color-brand-darkblue)] transition-[background-color,color,translate,box-shadow] duration-300 ease-out hover:translate-x-0.5 hover:translate-y-1 hover:bg-brand-darkblue hover:text-white hover:shadow-[0_0_0_0_var(--color-brand-darkblue)] focus-visible:bg-brand-darkblue focus-visible:text-white motion-reduce:transition-none short:min-h-[46px] short:text-base';
// Inicio de la web en el idioma del cliente (no hay versión en alemán: va la inglesa)
const homeUrl = (lang: WrappedData['lang']) => (lang === 'es' ? '/' : '/en');
const NAV_BUTTON = 'pointer-events-auto size-12 cursor-pointer rounded-full border-2 border-current bg-transparent p-0 font-[family-name:var(--font-instrument)] text-xl font-semibold leading-none text-inherit disabled:cursor-default disabled:opacity-30';

export default function Wrapped({ data }: { data: WrappedData }) {
  const root = useRef<HTMLDivElement>(null);
  const t = COPY[data.lang];
  const slides = buildSlides(data);

  useLayoutEffect(() => {
    const el = root.current!;
    const deck = el.querySelector<HTMLElement>('[data-deck]')!;
    const sections = [...el.querySelectorAll<HTMLElement>('section')];
    const [prev, next] = el.querySelectorAll<HTMLButtonElement>('nav button');
    const marks = el.querySelectorAll<HTMLElement>('[data-mark]');
    const chrome = el.querySelectorAll<HTMLElement>('[data-chrome]');
    const nav = el.querySelector<HTMLElement>('[data-nav]')!;
    const canvas = el.querySelector<HTMLCanvasElement>('canvas')!;
    const chart = el.querySelector<SVGSVGElement>('[data-chart]');
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const total = Number(canvas.dataset.dots);
    const live = { dots: calm ? total : 0, year: calm ? 1 : 0 };
    const seen = new Set<number>();
    let current = 0;

    const drawDots = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight, g = canvas.getContext('2d');
      if (!w || !h || !g) return;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = w * dpr; canvas.height = h * dpr;
      const cols = Math.ceil(Math.sqrt((total * w) / h)), q = Math.min(w / cols, h / Math.ceil(total / cols));
      g.scale(dpr, dpr); g.fillStyle = '#283750';
      for (let i = 0; i < Math.round(live.dots); i++) {
        g.beginPath(); g.arc(((i % cols) + 0.5) * q, (Math.floor(i / cols) + 0.5) * q, q * 0.34, 0, 7); g.fill();
      }
    };

    const drawYear = () => {
      if (!chart || !data.weeks) return;
      const w = chart.clientWidth, h = chart.clientHeight;
      if (!w || !h) return;
      const { now, prev: old } = data.weeks;
      const base = h - 30, max = Math.max(...now, ...(old ?? [])) * 1.06, last = Math.max(now.length, old?.length ?? 0, 52) - 1;
      const X = (i: number) => (i / last) * w, Y = (v: number) => base - (v / max) * (base - 30);
      const line = (a: number[]) => a.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join('');
      // Solo números y textos propios: nada de esto viene del visitante
      chart.innerHTML = `<defs><clipPath id="wr-clip"><rect width="${w * live.year}" height="${h}"/></clipPath></defs>
        ${old ? `<rect x="${X(26)}" y="28" width="${w - X(26)}" height="${base - 28}" fill="#fff" opacity=".07"/><path d="${line(old)}" fill="none" stroke="#c8aff0" stroke-width="2" stroke-dasharray="4 5"/>` : ''}
        <g clip-path="url(#wr-clip)"><path d="${line(now)}L${X(now.length - 1)} ${base}L0 ${base}Z" fill="#b4dc19" opacity=".22"/><path d="${line(now)}" fill="none" stroke="#b4dc19" stroke-width="4" stroke-linejoin="round"/></g>
        <g font-size="15" font-weight="600"><text y="16" fill="#b4dc19">${data.year}</text>${old ? `<text x="48" y="16" fill="#c8aff0">${data.year - 1}</text>` : ''}<text x="${old ? 100 : 48}" y="16" fill="#f4f4ee">${t.axis}</text>
        ${t.months.map((m, i) => `<text x="${X(i * 13)}" y="${h - 6}" fill="#f4f4ee">${m}</text>`).join('')}</g>`;
    };

    const ctx = gsap.context(() => {}, el);
    const timelines = calm ? [] : sections.map((s) => {
      let tl!: gsap.core.Timeline;
      ctx.add(() => {
        const q = (sel: string) => s.querySelectorAll<HTMLElement>(sel);
        tl = gsap.timeline({ paused: true });
        const from = (sel: string, vars: gsap.TweenVars, at: number) => { const n = q(sel); if (n.length) tl.from(n, vars, at); };
        from('[data-line="h"]', { scaleX: 0, duration: 0.9, stagger: 0.06, ease: 'power2.inOut' }, 0);
        from('[data-line="v"]', { scaleY: 0, duration: 0.9, stagger: 0.06, ease: 'power2.inOut' }, 0.1);
        from('[data-a]', { y: 46, autoAlpha: 0, duration: 0.7, stagger: 0.13, ease: 'power3.out' }, q('[data-line]').length ? 0.5 : 0);
        from('[data-tile]', { scale: 0, autoAlpha: 0, duration: 0.6, stagger: 0.07, ease: 'back.out(1.6)' }, 0.8);
        q('[data-n]').forEach((n) => {
          const o = { v: 0 }, end = Number(n.dataset.n), f = new Intl.NumberFormat(data.lang, { useGrouping: 'always' } as unknown as Intl.NumberFormatOptions);
          tl.to(o, { v: end, duration: 1.5, ease: 'power2.out', onUpdate: () => { n.textContent = f.format(Math.round(o.v)); } }, 0.1);
        });
        if (s.contains(canvas)) tl.to(live, { dots: total, duration: 2.4, ease: 'power1.inOut', onUpdate: drawDots }, 0.3);
        if (chart && s.contains(chart)) tl.to(live, { year: 1, duration: 2.8, ease: 'power1.inOut', onUpdate: () => chart.querySelector('clipPath rect')?.setAttribute('width', String(chart.clientWidth * live.year)) }, 0.4);
        from('[data-up]', { scaleY: 0, transformOrigin: '50% 100%', duration: 1.1, stagger: 0.35, ease: 'expo.out' }, 0.4);
        from('[data-side]', { scaleX: 0, transformOrigin: '0 50%', duration: 0.9, stagger: 0.12, ease: 'expo.out' }, 0.35);
        from('[data-late]', { autoAlpha: 0, duration: 0.4, stagger: 0.12 }, 0.9);
        from('[data-pop]', { scale: 0, duration: 0.9, stagger: 0.14, ease: 'back.out(1.7)' }, 0.35);
        from('[data-panel]', { yPercent: 110, duration: 0.8, ease: 'power3.out' }, 0.5);
        from('[data-chip]', { scale: 0, duration: 0.35, stagger: 0.05, ease: 'back.out(2)' }, 1);
      });
      return tl;
    });

    const show = (i: number) => {
      current = i;
      chrome.forEach((n) => { n.style.color = slides[i].ink ?? '#283750'; n.style.setProperty('--dot', slides[i].id === 'people' ? '#fff' : '#01b6ce'); });
      marks.forEach((m, j) => m.toggleAttribute('data-on', j <= i));
      prev.disabled = i === 0; next.disabled = i === sections.length - 1;
      nav.toggleAttribute('data-big', i === 0 || i === sections.length - 1);
      sections.forEach((s, j) => { s.inert = j !== i; });
      timelines[i]?.play();
      if (!seen.has(i)) {
        seen.add(i);
        if (i === 0) track('wrapped_open', data.client);
        if (i === sections.length - 1) track('wrapped_complete', data.client);
      }
    };
    const go = (i: number) => {
      if (i >= 0 && i < sections.length) deck.scrollTo({ left: i * deck.clientWidth, behavior: calm ? 'auto' : 'smooth' });
    };
    const onClick = (e: MouseEvent) => {
      if ((e.target as Element).closest('a') || String(getSelection())) return;
      go(current + (e.clientX < innerWidth / 3 ? -1 : 1));
    };
    const onKey = (e: KeyboardEvent) => {
      const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (step) { e.preventDefault(); go(current + step); }
    };
    const back = () => go(current - 1), forward = () => go(current + 1);

    const resize = new ResizeObserver(() => { drawDots(); drawYear(); });
    resize.observe(canvas); if (chart) resize.observe(chart);
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) show(sections.indexOf(e.target as HTMLElement)); }), { root: deck, threshold: 0.55 });
    sections.forEach((s) => io.observe(s));
    deck.addEventListener('click', onClick); addEventListener('keydown', onKey);
    prev.addEventListener('click', back); next.addEventListener('click', forward);

    return () => {
      ctx.revert(); resize.disconnect(); io.disconnect();
      deck.removeEventListener('click', onClick); removeEventListener('keydown', onKey);
      prev.removeEventListener('click', back); next.removeEventListener('click', forward);
    };
    // `data` es estático: viene del JSON del cliente
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  return (
    <div ref={root} className="fixed inset-0 bg-brand-darkblue font-[family-name:var(--font-instrument)] text-[17px] font-medium leading-normal text-brand-darkblue [--gx:max(24px,6vw)] [color-scheme:light] [&_*]:min-w-0 [&_:focus-visible]:outline-[3px] [&_:focus-visible]:outline-offset-[3px] [&_:focus-visible]:outline-current [&_:focus-visible]:outline-solid">
      <div data-chrome="" aria-hidden="true" className="absolute inset-x-4 top-3.5 z-3 flex gap-[5px] transition-colors duration-300 motion-reduce:transition-none">
        {slides.map((s) => (
          <i key={s.id} data-mark="" className="h-1 flex-1 overflow-hidden rounded bg-current/28 after:block after:h-full after:origin-left after:scale-x-0 after:rounded after:bg-current after:transition-transform after:duration-[450ms] data-on:after:scale-x-100 motion-reduce:after:transition-none" />
        ))}
      </div>
      <main data-deck="" tabIndex={0} aria-label={t.share(data.client, data.year)} className="flex h-full snap-x snap-mandatory overflow-x-auto overflow-y-hidden outline-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {slides.map((s) => <section key={s.id} className={cx(SLIDE, LAYOUT[s.layout], s.cls)}>{s.body}</section>)}
      </main>
      <nav data-chrome="" data-nav="" className="group pointer-events-none absolute bottom-[18px] left-6 right-5 z-3 flex items-center gap-2 transition-colors duration-300 motion-reduce:transition-none">
        {/* Más grande en la portada y en el cierre; lleva al inicio de la web */}
        <a href={homeUrl(data.lang)} aria-label="Hippo" onClick={() => track('wrapped_home', data.client)}
          className="pointer-events-auto mr-auto block h-[26px] w-[76px] text-inherit transition-[height,width] duration-300 group-data-big:h-11 group-data-big:w-[148px] motion-reduce:transition-none">
          <HippoLogo className="size-full" />
        </a>
        <button type="button" aria-label={t.prev} className={NAV_BUTTON}>←</button>
        <button type="button" aria-label={t.next} className={NAV_BUTTON}>→</button>
      </nav>
    </div>
  );
}
