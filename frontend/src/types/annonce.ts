import type { Categorie } from './categorie'

export type StatutAnnonce = 'brouillon' | 'en_moderation' | 'publiee' | 'refusee' | 'archivee'

export interface Photo {
  id: number
  url: string
  /** Variante 480 px (l'original si elle n'existe pas). */
  url_miniature: string
  /** Variante 1200 px (l'original si elle n'existe pas). */
  url_moyenne: string
  ordre: number
  est_principale: boolean
}

export interface ProprietaireAnnonce {
  id: number
  prenom: string
  /** Initiale du nom (ex. "B."). */
  nom: string
  ville: string | null
  verifie: boolean
  membre_depuis: string | null
  /** Renseignes sur la page de detail uniquement. */
  nombre_avis?: number | null
  note_moyenne?: number | null
}

export interface Annonce {
  id: number
  titre: string
  description: string
  prix_par_jour: string
  ville: string | null
  latitude: string | null
  /** Exacte pour le proprietaire, arrondie (~300 m) pour les autres. */
  longitude: string | null
  /** Vrai si latitude et longitude sont exactes (proprietaire). */
  position_exacte: boolean
  /** Adresse exacte : renvoyee au proprietaire uniquement. */
  quartier?: string | null
  adresse?: string | null
  distance_km: number | null
  statut: StatutAnnonce
  motif_refus: string | null
  categorie: Categorie
  photos: Photo[]
  proprietaire?: ProprietaireAnnonce
  date_creation: string
  date_modification: string | null
}

export interface RechercheAnnoncesPayload {
  id_categorie?: number
  id_secteur?: number
  ville?: string
  latitude?: number
  longitude?: number
  rayon_km?: number
  par_page?: number
  page?: number
  tri?: TriAnnonces
}

export type TriAnnonces = 'recentes' | 'prix_croissant' | 'prix_decroissant'

export interface CreerAnnoncePayload {
  titre: string
  description: string
  prix_par_jour?: number
  ville?: string
  quartier?: string
  adresse?: string
  latitude?: number | null
  longitude?: number | null
  id_categorie: number
}

export type ModifierAnnoncePayload = Partial<CreerAnnoncePayload>
