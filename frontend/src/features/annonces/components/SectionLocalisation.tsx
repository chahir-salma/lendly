import { MapPin } from 'lucide-react'

interface SectionLocalisationProps {
  ville: string | null
  latitude: string | null
  longitude: string | null
}

/** Ecart (en degres) autour du point : zone de la ville, pas l'adresse. */
const ECART = 0.04

/**
 * Carte OpenStreetMap de la zone (sans marqueur, l'adresse exacte n'est pas
 * publique) ou, sans coordonnees, la ville seule.
 */
export function SectionLocalisation({ ville, latitude, longitude }: SectionLocalisationProps) {
  const lat = latitude !== null ? Number(latitude) : null
  const lng = longitude !== null ? Number(longitude) : null
  const carte =
    lat !== null && lng !== null && !Number.isNaN(lat) && !Number.isNaN(lng)
      ? `https://www.openstreetmap.org/export/embed.html?bbox=${lng - ECART}%2C${lat - ECART}%2C${lng + ECART}%2C${lat + ECART}&layer=mapnik`
      : null

  return (
    <section aria-labelledby="localisation-titre">
      <h2 id="localisation-titre" className="mb-5 flex items-center gap-3 text-2xl font-bold sm:text-3xl">
        <span aria-hidden="true" className="h-6 w-1.5 rounded-full bg-accent" />
        Où se trouve l’objet
      </h2>
      {carte && (
        <iframe
          title={`Carte de la zone : ${ville ?? 'localisation de l’objet'}`}
          src={carte}
          loading="lazy"
          className="mb-3 aspect-[16/9] w-full rounded-3xl border border-border shadow-soft sm:aspect-[16/7]"
        />
      )}
      <p className="flex items-start gap-3 rounded-2xl bg-surface px-5 py-4 text-ink">
        <MapPin size={20} className="mt-0.5 shrink-0 text-cta" aria-hidden="true" />
        <span>
          <span className="block font-bold">{ville ?? 'Ville non précisée'}</span>
          <span className="text-sm text-text-muted">L’adresse exacte est communiquée après acceptation.</span>
        </span>
      </p>
    </section>
  )
}
