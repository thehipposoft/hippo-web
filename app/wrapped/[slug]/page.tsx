import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Wrapped from "@/components/wrapped/Wrapped";
import { getStaticParams, getWrapped } from "@/lib/wrapped";

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = getStaticParams;
// Página suelta, sin navegaciones internas: la validación de navegación instantánea (solo en dev)
// no aplica y fallaba al probar con un código que no es de ningún cliente (404).
export const instant = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = getWrapped((await params).slug);
  if (!data) return {};
  return { title: `${data.client} ${data.year} · Hippo`, robots: { index: false, follow: false } };
}

export default async function Page({ params }: Props) {
  const data = getWrapped((await params).slug);
  if (!data) notFound();
  return <Wrapped data={data} />;
}
