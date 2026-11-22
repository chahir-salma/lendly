import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { Crosshair, LoaderCircle, Trash2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

export interface Position {
  latitude: number
  longitude: number
}

interface ChoixPositionProps {
  position: Position | null
  onChange: (position: Position | null) => void
}

/** Vue par defaut sans position : le Maroc entier. */
const CENTRE_PAR_DEFAUT: L.LatLngTuple = [31.8, -7.1]
const ZOOM_PAR_DEFAUT = 5
const ZOOM_POSITION = 16

const iconeRepere = L.divIcon({
  className: '',
  html: `<svg width="36" height="44" viewBox="0 0 36 44" aria-hidden="true"><path d="M18 43s15-14.6 15-25A15 15 0 0 0 3 18c0 10.4 15 25 15 25z" fill="#C94A1F" stroke="#fff" stroke-width="2"/><circle cx="18" cy="18" r="5.5" fill="#fff"/></svg>`,
  iconSize: [36, 44],
  iconAnchor: [18, 43],
})

function messageErreurGeolocalisation(erreur: GeolocationPositionError): string {
  if (erreur.code === erreur.PERMISSION_DENIED) {
    return 'Vous avez refusé l’accès à votre position. Placez le repère sur la carte, ou autorisez la localisation dans les réglages de votre navigateur.'
  }

  return 'Votre position est introuvable pour le moment. Placez le repère sur la carte.'
}

/**
 * Carte OpenStreetMap (Leaflet, sans cle d'API) ou le proprietaire place ou
 * deplace le repere de son objet. Cette position exacte n'est jamais
 * publique : les visiteurs ne voient qu'une zone d'environ 300 m.
 */
export default function ChoixPosition({ position, onChange }: ChoixPositionProps) {
  const conteneur = useRef<HTMLDivElement>(null)
  const carte = useRef<L.Map | null>(null)
  const repere = useRef<L.Marker | null>(null)
  const surChangement = useRef(onChange)
  const [localisationEnCours, setLocalisationEnCours] = useState(false)
  const [erreur, setErreur] = useState<string | null>(null)

  useEffect(() => {
    surChangement.current = onChange
  }, [onChange])

  // Creation de la carte (une seule fois).
  useEffect(() => {
    if (!conteneur.current) {
      return
    }

    const instance = L.map(conteneur.current, { scrollWheelZoom: false }).setView(CENTRE_PAR_DEFAUT, ZOOM_PAR_DEFAUT)
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(instance)
    instance.on('click', (evenement: L.LeafletMouseEvent) => {
      surChangement.current({ latitude: evenement.latlng.lat, longitude: evenement.latlng.lng })
    })
    carte.current = instance

    return () => {
      instance.remove()
      carte.current = null
      repere.current = null
    }
  }, [])

  // Synchronisation du repere avec la position du formulaire.
  useEffect(() => {
    const instance = carte.current
    if (!instance) {
      return
    }

    if (!position) {
      repere.current?.remove()
      repere.current = null
      return
    }

    const point: L.LatLngTuple = [position.latitude, position.longitude]
    if (repere.current) {
      repere.current.setLatLng(point)
    } else {
      const nouveau = L.marker(point, {
        icon: iconeRepere,
        draggable: true,
        keyboard: true,
        title: 'Position de l’objet',
      })
      nouveau.on('dragend', () => {
        const { lat, lng } = nouveau.getLatLng()
        surChangement.current({ latitude: lat, longitude: lng })
      })
      nouveau.addTo(instance)
      repere.current = nouveau
      instance.setView(point, Math.max(instance.getZoom(), ZOOM_POSITION))
    }
  }, [position])

  const utiliserMaPosition = () => {
    if (!navigator.geolocation) {
      setErreur('La géolocalisation n’est pas disponible sur ce navigateur. Placez le repère sur la carte.')
      return
    }

    setErreur(null)
    setLocalisationEnCours(true)
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocalisationEnCours(false)
        onChange({ latitude: coords.latitude, longitude: coords.longitude })
        carte.current?.setView([coords.latitude, coords.longitude], ZOOM_POSITION)
      },
      (erreurPosition) => {
        setLocalisationEnCours(false)
        setErreur(messageErreurGeolocalisation(erreurPosition))
      },
      { enableHighAccuracy: true, timeout: 15_000 },
    )
  }

  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={utiliserMaPosition}
          disabled={localisationEnCours}
          className="inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-primary px-4 text-sm font-bold text-primary transition hover:bg-navy hover:text-white disabled:opacity-60"
        >
          {localisationEnCours ? (
            <LoaderCircle size={18} className="animate-spin" aria-hidden="true" />
          ) : (
            <Crosshair size={18} aria-hidden="true" />
          )}
          {localisationEnCours ? 'Localisation…' : 'Utiliser ma position actuelle'}
        </button>
        {position && (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold text-text-muted transition hover:text-error"
          >
            <Trash2 size={16} aria-hidden="true" />
            Retirer la position
          </button>
        )}
      </div>
      {erreur && (
        <p role="alert" className="mb-3 rounded-xl bg-error-bg px-4 py-3 text-sm font-semibold text-error">
          {erreur}
        </p>
      )}
      <div
        ref={conteneur}
        role="application"
        aria-label="Carte : touchez ou cliquez pour placer le repère, faites-le glisser pour l’ajuster"
        className="relative z-0 h-64 w-full overflow-hidden rounded-2xl border border-border sm:h-72"
      />
      <p className="mt-2 text-xs text-text-muted">
        {position
          ? 'Faites glisser le repère pour l’ajuster.'
          : 'Touchez la carte pour placer le repère, ou utilisez votre position actuelle.'}
      </p>
    </div>
  )
}
