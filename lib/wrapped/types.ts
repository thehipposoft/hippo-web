export type Lang = 'es' | 'en' | 'de';

/** Todo bloque opcional que falte en el JSON simplemente no genera pantalla. */
export type WrappedData = {
  slug: string; // nombre + código aleatorio: es lo único que protege el link
  lang: Lang;
  client: string;
  year: number;
  /** Personas reales. `where` si se filtró por país para descartar bots. */
  people: { count: number; where?: string };
  /**
   * Todos los países: `total` usuarios de `count` países; `list`, los principales (de mayor a menor).
   * El resto se agrupa en "otros". Complementa `people` cuando ese dato se filtró por país.
   */
  countries?: { total: number; count: number; list: { name: string; users: number }[] };
  /** Usuarios activos por semana, de enero a diciembre. `prev` solo si hay año anterior completo. */
  weeks?: { now: number[]; prev?: number[] };
  /** Mejor día. Incluir solo si se verificó que no son bots ni el propio equipo. */
  peak?: { date: string; views: number; normal: number };
  /** Vistas por persona, de mayor a menor. */
  pages?: { name: string; perPerson: number }[];
  cities?: { name: string; users: number; lat: number; lon: number; label?: 'left' | 'right' | 'below' }[];
  search?: { visits: number; ai?: number };
  /** Filas de la tarjeta final. */
  share: { value: string; label: string }[];
  /** Cierre: una idea concreta para el año que viene, en el idioma del cliente. */
  idea: { title: string; text: string; query?: string; position?: number };
};
