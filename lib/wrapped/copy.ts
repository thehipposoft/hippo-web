import type { Lang } from './types';

type Copy = {
  intro: string; people: (where?: string) => string; perDot: string;
  countriesTitle: (n: number) => string; countriesHome: (c: string, k: number) => string; countriesTop: (c: string) => string; countriesOther: (n: number) => string;
  halfTitle: string; half: (a: number, b: number, y: number) => string;
  yearTitle: string; yearText: string; axis: string; months: [string, string, string, string];
  peakTitle: (d: string) => string; peakText: (v: string, times: number) => string; normal: string;
  pagesTitle: (p: string) => string; pagesText: (p: string, n: string) => string;
  citiesTitle: string; citiesText: (n: string) => string;
  searchTitle: string; searchText: string; ai: (n: number) => string; aiText: string;
  share: (c: string, y: number) => string; position: (y: number) => string; cta: (y: number) => string;
  thanksTitle: string; site: string; thanksText: (y: number) => [string, string];
  rank: string; prev: string; next: string;
};

export const COPY: Record<Lang, Copy> = {
  es: {
    intro: 'Así fue tu año en la web. Toca para empezar.',
    people: (w) => (w ? `personas en ${w} entraron a tu sitio` : 'personas entraron a tu sitio'),
    perDot: 'Aquí están todas: cada punto es una.',
    countriesTitle: (n) => `usuarios desde ${n} países`,
    countriesHome: (c, k) => `${c} sigue siendo tu casa: ${k} de cada 10 llegaron desde ahí.`,
    countriesTop: (c) => `${c} encabeza la lista.`,
    countriesOther: (n) => `Otros ${n} países`,
    halfTitle: 'El segundo semestre fue tuyo',
    half: (a, b, y) => `Desde julio superaste a ${y} en ${a} de ${b} semanas.`,
    yearTitle: 'Tu año, semana a semana',
    yearText: 'Cada pico es gente que llegó a conocerte.',
    axis: 'usuarios por semana', months: ['Ene', 'Abr', 'Jul', 'Oct'],
    peakTitle: (d) => `Tu gran día: ${d}`,
    peakText: (v, t) => `Se vieron unas ${v} páginas de tu sitio, ${t} veces más que en un día normal.`,
    normal: 'Un día normal',
    pagesTitle: (p) => `${p}: ahí se quedan`,
    pagesText: (p, n) => `Quien entró a ${p} vio esa página ${n} veces de media. Es lo que más vuelven a mirar.`,
    citiesTitle: 'Te miran desde aquí',
    citiesText: (n) => `${n} es la ciudad desde donde más personas te visitaron.`,
    searchTitle: 'visitas llegaron desde buscadores',
    searchText: 'Personas que buscaron y te encontraron.',
    ai: (n) => `Y ${n} llegaron desde un asistente de IA`, aiText: 'Un canal nuevo que vale la pena seguir.',
    share: (c, y) => `${c} en ${y}`,
    position: (y) => `Tu posición media en Google para esta búsqueda durante ${y}.`,
    cta: (y) => `Hablemos de tu ${y}`,
    thanksTitle: 'Gracias por este año juntos', site: 'Visita nuestro nuevo sitio', thanksText: (y) => [`Les deseamos un próspero ${y}.`, 'Aquí estamos para seguir construyendo y creciendo juntos.'], rank: 'Puesto', prev: 'Anterior', next: 'Siguiente',
  },
  en: {
    intro: 'This was your year on the web. Tap to start.',
    people: (w) => (w ? `people in ${w} visited your site` : 'people visited your site'),
    perDot: 'Here they all are: every dot is one person.',
    countriesTitle: (n) => `users from ${n} countries`,
    countriesHome: (c, k) => `${c} is still home: ${k} in 10 came from there.`,
    countriesTop: (c) => `${c} tops the list.`,
    countriesOther: (n) => `${n} other countries`,
    halfTitle: 'The second half was yours',
    half: (a, b, y) => `Since July you beat ${y} in ${a} out of ${b} weeks.`,
    yearTitle: 'Your year, week by week',
    yearText: 'Every peak is people getting to know you.',
    axis: 'users per week', months: ['Jan', 'Apr', 'Jul', 'Oct'],
    peakTitle: (d) => `Your big day: ${d}`,
    peakText: (v, t) => `Around ${v} pages of your site were viewed, ${t} times a normal day.`,
    normal: 'A normal day',
    pagesTitle: (p) => `${p} is where they stay`,
    pagesText: (p, n) => `People who opened ${p} viewed it ${n} times on average. It is what they come back to most.`,
    citiesTitle: 'They found you from here',
    citiesText: (n) => `${n} is the city that sent you the most people.`,
    searchTitle: 'visits came from search engines',
    searchText: 'People who searched and found you.',
    ai: (n) => `And ${n} came from an AI assistant`, aiText: 'A new channel worth watching.',
    share: (c, y) => `${c} in ${y}`,
    position: (y) => `Your average Google position for this search in ${y}.`,
    cta: (y) => `Let’s talk about ${y}`,
    thanksTitle: 'Thank you for this year together', site: 'Visit our new site', thanksText: (y) => [`We wish you a prosperous ${y}.`, 'We’re here to keep building and growing together.'], rank: 'Position', prev: 'Previous', next: 'Next',
  },
  de: {
    intro: 'Das war Ihr Jahr im Web. Tippen Sie, um zu starten.',
    people: (w) => (w ? `Menschen in ${w} haben Ihre Website besucht` : 'Menschen haben Ihre Website besucht'),
    perDot: 'Hier sind sie alle: Jeder Punkt ist ein Mensch.',
    countriesTitle: (n) => `Nutzer aus ${n} Ländern`,
    countriesHome: (c, k) => `${c} bleibt Ihr Zuhause: ${k} von 10 kamen von dort.`,
    countriesTop: (c) => `${c} führt die Liste an.`,
    countriesOther: (n) => `${n} weitere Länder`,
    halfTitle: 'Das zweite Halbjahr gehörte Ihnen',
    half: (a, b, y) => `Seit Juli lagen Sie in ${a} von ${b} Wochen über ${y}.`,
    yearTitle: 'Ihr Jahr, Woche für Woche',
    yearText: 'Hinter jeder Spitze stehen Menschen, die Sie kennenlernen.',
    axis: 'Nutzer pro Woche', months: ['Jan', 'Apr', 'Jul', 'Okt'],
    peakTitle: (d) => `Ihr großer Tag: ${d}`,
    peakText: (v, t) => `Rund ${v} Seiten Ihrer Website wurden aufgerufen, ${t}-mal so viele wie an einem normalen Tag.`,
    normal: 'Ein normaler Tag',
    pagesTitle: (p) => `${p}: Hier bleibt man hängen`,
    pagesText: (p, n) => `Wer „${p}“ geöffnet hat, sah sich die Seite im Schnitt ${n}-mal an. Keine andere wird so oft wieder aufgerufen.`,
    citiesTitle: 'Von hier aus schaut man auf Sie',
    citiesText: (n) => `Die meisten Besucher kamen aus ${n}.`,
    searchTitle: 'Besuche kamen über Suchmaschinen',
    searchText: 'Menschen, die gesucht und Sie gefunden haben.',
    ai: (n) => `Und ${n} kamen über einen KI-Assistenten`, aiText: 'Ein neuer Kanal, den man im Blick behalten sollte.',
    share: (c, y) => `${c} im Jahr ${y}`,
    position: (y) => `Ihre durchschnittliche Google-Position für diese Suche im Jahr ${y}.`,
    cta: (y) => `Sprechen wir über ${y}`,
    thanksTitle: 'Danke für dieses gemeinsame Jahr', site: 'Zu unserer neuen Website', thanksText: (y) => [`Wir wünschen Ihnen ein erfolgreiches ${y}.`, 'Wir sind weiter für Sie da, um gemeinsam zu bauen und zu wachsen.'], rank: 'Platz', prev: 'Zurück', next: 'Weiter',
  },
};
