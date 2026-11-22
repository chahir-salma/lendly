/**
 * Geocodage inverse avec Nominatim (OpenStreetMap), sans cle d'API.
 * Politique d'usage : au plus une requete par seconde, pas d'usage
 * intensif. Les appels sont donc espaces et mis en cache, et ne partent
 * que lorsque le proprietaire place le repere (jamais en continu).
 */

const URL_NOMINATIM = 'https://nominatim.openstreetmap.org/reverse'
const INTERVALLE_MIN_MS = 1100

export interface LieuDetecte {
  ville: string | null
  quartier: string | null
}

interface ReponseNominatim {
  address?: Record<string, string | undefined>
}

const cache = new Map<string, LieuDetecte>()
let dernierAppel = 0

const attendre = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** Ville et quartier d'un point, ou null si le service ne repond pas. */
export async function geocoderInverse(latitude: number, longitude: number): Promise<LieuDetecte | null> {
  // Cle a ~100 m : deplacer legerement le repere ne relance pas d'appel.
  const cle = `${latitude.toFixed(3)},${longitude.toFixed(3)}`
  const enCache = cache.get(cle)
  if (enCache) {
    return enCache
  }

  const delai = dernierAppel + INTERVALLE_MIN_MS - Date.now()
  if (delai > 0) {
    await attendre(delai)
  }
  dernierAppel = Date.now()

  const parametres = new URLSearchParams({
    format: 'jsonv2',
    lat: String(latitude),
    lon: String(longitude),
    zoom: '16',
    addressdetails: '1',
    'accept-language': 'fr',
  })

  try {
    const reponse = await fetch(`${URL_NOMINATIM}?${parametres}`)
    if (!reponse.ok) {
      return null
    }
    const { address = {} } = (await reponse.json()) as ReponseNominatim
    const lieu: LieuDetecte = {
      ville: address.city ?? address.town ?? address.village ?? address.municipality ?? null,
      quartier: address.suburb ?? address.neighbourhood ?? address.quarter ?? address.city_district ?? null,
    }
    cache.set(cle, lieu)

    return lieu
  } catch {
    return null
  }
}
