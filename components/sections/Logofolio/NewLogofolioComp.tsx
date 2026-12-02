'use client'
import { useRef, type ReactNode } from 'react'
import Image from 'next/image'
import { createLogofolioSingle } from '@/animations/branding/logofolioSingle'
import ScrollCue from '@/components/ScrollCue'
import { useGsap } from '@/lib/useGsap'
import LogofolioSingleComp from './LogofolioSingleComp'
import { useTranslations } from 'next-intl'
import { LOGOFOLIO_ANCHOR, LOGOFOLIO_SECTION } from '@/lib/logofolioSlugs'
import { Link } from '@/i18n/navigation'

export interface LogofolioTypes {
    logo: string,
    backgroundOne: string,
    backgroundTwo: string,
    secondSectionCustom?: boolean,
    itemImage: string,
    contain?: boolean,
    left? : boolean
    gallery?: string[],
    colorPrimary: string,
    colorSecondary: string[],
    legend: string,
    backgroundLegend?: string,
    backgroundLegendImage?: string,
    backgroundThree?: string,
    backgroundFinal?: string,
    name: string,
    country: string,
    date: string,
    href?: string
    // Ficha final (<LogofolioSingleComp />)
    description?: string[],
    concept?: string[],
    content?: ReactNode,
    logoSizes?: string[],
    vectorColors?: string[]
    /** Reemplaza todo lo que sigue a los colores (leyenda, fondo final y ficha con galería) */
    ending?: ReactNode
    /** Color del cartel "scroll" sobre backgroundOne (por defecto negro; blanco en fondos oscuros) */
    scrollCueClassName?: string
}

type LogofolioObjectTypes = {
    data: LogofolioTypes
}

const NewLogofolioComp = ({
    data
}:LogofolioObjectTypes) => {

    const container = useRef<HTMLDivElement>(null)
    const t = useTranslations('Logofolio.ui')

    useGsap((root) => createLogofolioSingle(root), container)

  return (
    <div ref={container} className='flex flex-col'>
        {/* Cartel "scroll": abajo al centro de la primera pantalla. El envoltorio se desvanece al scrollear */}
        <div data-logofolio-scroll-out className='absolute bottom-8 left-1/2 -translate-x-1/2 z-30'>
            <ScrollCue data-logofolio-scroll label={t('scroll')} className={`text-[clamp(1rem,1.3vw,1.4rem)] ${data.scrollCueClassName ?? 'text-brand-black'}`} />
        </div>
        <div data-logofolio-head className='min-h-44 flex items-end md:items-center pb-3 md:pb-0 justify-between mx-auto max-w-6xl w-full sticky top-0 bg-white rounded-b-xl px-6 z-30 backdrop-blur-md'>
            <h1 data-logofolio-title data-logofolio-heading className='font-display text-5xl font-bold text-black'>
                {data.name}
            </h1>
            <div data-logofolio-title className='flex items-center gap-8'>
                <h4 className='hidden font-display text-base font-medium text-black md:block'>
                    <Link href={`/${LOGOFOLIO_SECTION}#${LOGOFOLIO_ANCHOR}`} className='hover:underline'>{t('back')}</Link>
                </h4>
            </div>
        </div>
        {/* Sube por debajo de la cabecera (-mt-44 = su alto inicial, min-h-44) para que el logo quede
            centrado en la pantalla desde la entrada, igual que cuando la cabecera ya se achicó */}
        <div className='h-[150vh] sticky top-0 -mt-44'>
            <Image sizes='100vw' fill src={data.backgroundOne} alt={t('backgroundAlt', { name: data.name })} className='-z-10' />
            <div className='flex h-svh items-center justify-center'>
                <Image src={data.logo} alt={t('logoAlt', { name: data.name })} sizes='375px' width={375} height={200} data-logofolio-logo className='h-auto max-h-[250px] max-w-[80vw] object-contain' />
            </div>
        </div>
        {
            data.secondSectionCustom ?
            // Mobile: sin la imagen de fondo, los tres logos uno abajo del otro (salud, casa, import)
            <div className='h-screen sticky top-0 flex items-center justify-center bg-white md:bg-transparent'>
                <Image sizes='100vw' src={data.backgroundTwo} fill className='hidden object-cover md:block' alt={t('imageAlt', { name: data.name })} />
                <div className='flex relative z-20 flex-col items-center gap-[6vh] md:flex-row md:gap-0'>
                    <Image src={"/assets/images/logofolio/perri-salud.png"} alt={t('subBrandAlt', { name: 'Perri Salud' })} width={440} height={210} className='h-auto w-[70vw] md:w-auto' />
                    <Image src={"/assets/images/logofolio/perri-import.png"} alt={t('subBrandAlt', { name: 'Perri Import' })} width={440} height={210} className='order-last h-auto w-[70vw] md:order-none md:w-auto' />
                    <Image src={"/assets/images/logofolio/perri-casa.png"} alt={t('subBrandAlt', { name: 'Perri Casa' })} width={440} height={210} className='h-auto w-[70vw] md:w-auto' />
                </div>
            </div>
            :
            <div className='h-screen sticky top-0'>
                <Image sizes='100vw' src={data.backgroundTwo} fill className='object-cover' alt={t('imageAlt', { name: data.name })} />
            </div>
        }

        <div className='h-screen flex flex-col lg:flex-row relative'>
            <div className={`${data.contain ? "bg-white" : ""} lg:w-1/2 relative h-screen`}>
                <Image sizes='50vw' src={data.itemImage} fill className={`${data.contain ? "object-contain" : "object-cover"} ${data.left && "object-left"}`} alt={t('itemAlt', { name: data.name })} />
            </div>
            <div style={{gridTemplateColumns: `repeat(${data.colorSecondary.length}, minmax(0, 1fr))`}} className={'lg:w-1/2 grid grid-rows-2 h-screen'}>
                <div style={{backgroundColor: data.colorPrimary}} className={`text-white col-span-full flex justify-end items-end p-4 w-full`}>
                    {data.colorPrimary}
                </div>
                {
                    data.colorSecondary.map((val, index) => (
                        <div style={{backgroundColor: val}} key={index} className='flex justify-end p-4 col-span-1'>
                            {/* Texto blanco salvo sobre el blanco (no se vería) */}
                            <p className={`${val === "#FFFFFF" ? "text-black" : "text-white"}`}>{val}</p>
                        </div>
                    ))
                }
            </div>
        </div>
        {data.ending ?? (
          <>
            <div className='flex flex-col relative'>
                <div data-logofolio-legend className='flex lg:flex-row flex-col h-screen sticky top-0'>
                    <div style={{backgroundColor: data.backgroundLegend}} className='lg:w-1/2 flex justify-center items-center relative h-screen lg:h-auto'>
                        {data.backgroundLegendImage && <Image sizes='50vw' src={data.backgroundLegendImage} alt={t('legendBackgroundAlt', { name: data.name })} fill className='object-cover' />}
                        <div className='flex flex-wrap justify-center gap-1 max-w-xl text-center font-display text-2xl font-medium relative z-20 px-8 md:px-0 w-3/5 text-white'>
                            {
                                data.legend.split(" ").map((char: string, index: number) => (
                                        <p data-logofolio-reveal key={index}>{char}</p>
                                ))
                            }
                        </div>
                    </div>
                    <div className='lg:w-1/2 relative' style={{backgroundColor: data.backgroundLegend}}>
                        {data.backgroundThree && <Image sizes='50vw' src={data.backgroundThree} fill className={`${data.contain ? "object-contain" : "object-cover"} legend-image`} alt={t('backgroundAlt', { name: data.name })} />}
                    </div>
                </div>
                <div style={{backgroundColor: data.backgroundLegend}} className='h-[50vh]' />
            </div>
            <div className='h-screen sticky top-0 flex items-end pb-12 '>
                {data.backgroundFinal && <Image src={data.backgroundFinal} alt='' className='object-cover -z-10' fill />}
            </div>
            <LogofolioSingleComp data={data} />
          </>
        )}
    </div>
  )
}

export default NewLogofolioComp
