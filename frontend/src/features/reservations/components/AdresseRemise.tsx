import { ExternalLink, MapPin } from 'lucide-react'
import type { AdresseRemise as Adresse } from '../../../types/reservation'

/**
 * Adresse exacte de remise, visible des deux parties une fois la
 * reservation acceptee.
 */
export function AdresseRemise({ adresse }: { adresse: Adresse }) {
  const lignes = [adresse.adresse, adresse.quartier, adresse.ville].filter(Boolean)
  const lienCarte =
    adresse.latitude !== null && adresse.longitude !== null
      ? `https://www.openstreetmap.org/?mlat=${adresse.latitude}&mlon=${adresse.longitude}#map=17/${adresse.latitude}/${adresse.longitude}`
      : null

  return (
    <div className="mt-3 flex items-start gap-3 rounded-2xl bg-sky px-4 py-3 text-sm text-sky-ink">
      <MapPin size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
      <div className="min-w-0">
        <p className="font-bold">Adresse de remise</p>
        {lignes.length > 0 ? (
          <p>{lignes.join(', ')}</p>
        ) : (
          <p>Adresse non renseignée : convenez du lieu de remise par message.</p>
        )}
        {lienCarte && (
          <a
            href={lienCarte}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 inline-flex min-h-11 items-center gap-1.5 font-semibold text-sky-ink underline"
          >
            Voir sur la carte
            <ExternalLink size={14} aria-hidden="true" />
          </a>
        )}
      </div>
    </div>
  )
}
