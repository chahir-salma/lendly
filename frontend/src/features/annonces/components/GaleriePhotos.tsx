import { ChevronLeft, ChevronRight, ImageOff } from 'lucide-react'
import { useRef, useState } from 'react'
import type { Photo } from '../../../types/annonce'

interface GaleriePhotosProps {
  photos: Photo[]
  titre: string
}

/**
 * Grande photo defilable (au doigt sur mobile, fleches sur ordinateur) et
 * miniatures cliquables.
 */
export function GaleriePhotos({ photos, titre }: GaleriePhotosProps) {
  const defilementRef = useRef<HTMLDivElement>(null)
  const [indexCourant, setIndexCourant] = useState(0)
  const triees = [...photos].sort((a, b) => Number(b.est_principale) - Number(a.est_principale) || a.ordre - b.ordre)

  const allerA = (index: number) => {
    const zone = defilementRef.current
    if (!zone || triees.length === 0) return
    const cible = (index + triees.length) % triees.length
    zone.scrollTo({ left: cible * zone.clientWidth, behavior: 'smooth' })
  }

  const onDefilement = () => {
    const zone = defilementRef.current
    if (zone) setIndexCourant(Math.round(zone.scrollLeft / zone.clientWidth))
  }

  if (triees.length === 0) {
    return (
      <div className="flex aspect-[4/3] flex-col items-center justify-center gap-2 rounded-3xl bg-surface text-text-muted sm:aspect-[16/9] lg:aspect-[21/9]">
        <ImageOff size={40} strokeWidth={1.5} aria-hidden="true" />
        Pas de photo
      </div>
    )
  }

  return (
    <div>
      <div className="group relative overflow-hidden rounded-3xl bg-surface shadow-card">
        <div
          ref={defilementRef}
          onScroll={onDefilement}
          className="flex snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto [&::-webkit-scrollbar]:hidden"
          aria-label={`Photos de ${titre}`}
          role="region"
        >
          {triees.map((photo, index) => (
            <img
              key={photo.id}
              src={photo.url_moyenne}
              alt={triees.length > 1 ? `${titre} (photo ${index + 1} sur ${triees.length})` : titre}
              className="aspect-[4/3] w-full shrink-0 snap-center object-cover sm:aspect-[16/9] lg:aspect-[21/9]"
              loading={index === 0 ? 'eager' : 'lazy'}
            />
          ))}
        </div>

        {triees.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => allerA(indexCourant - 1)}
              aria-label="Photo précédente"
              className="absolute top-1/2 left-3 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-bg/90 text-ink shadow-soft transition hover:bg-bg md:inline-flex"
            >
              <ChevronLeft size={20} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => allerA(indexCourant + 1)}
              aria-label="Photo suivante"
              className="absolute top-1/2 right-3 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-bg/90 text-ink shadow-soft transition hover:bg-bg md:inline-flex"
            >
              <ChevronRight size={20} aria-hidden="true" />
            </button>
            <span className="absolute right-3 bottom-3 rounded-full bg-navy/80 px-3 py-1 text-xs font-bold text-white">
              {indexCourant + 1} / {triees.length}
            </span>
          </>
        )}
      </div>

      {triees.length > 1 && (
        <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
          {triees.map((photo, index) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => allerA(index)}
              aria-label={`Afficher la photo ${index + 1}`}
              aria-pressed={index === indexCourant}
              className={`shrink-0 overflow-hidden rounded-xl ring-2 transition ${
                index === indexCourant ? 'ring-navy' : 'opacity-70 ring-transparent hover:opacity-100'
              }`}
            >
              <img src={photo.url_miniature} alt="" className="h-20 w-28 object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
