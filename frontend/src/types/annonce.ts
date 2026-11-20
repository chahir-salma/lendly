import type { Categorie } from './categorie'

export type TypeOffre = 'location' | 'pret'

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
  nom: string
  prenom: string
}

export interface Annonce {
  id: number
  titre: string
  description: string
  type_offre: TypeOffre
  prix_par_jour: string
  ville: string | null
  latitude: string | null
  longitude: string | null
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
  type_offre?: TypeOffre
  id_secteur?: number
  ville?: string
  latitude?: number
  longitude?: number
  rayon_km?: number
  par_page?: number
  page?: number
}

export interface CreerAnnoncePayload {
  titre: string
  description: string
  type_offre: TypeOffre
  prix_par_jour?: number
  ville?: string
  latitude?: number
  longitude?: number
  id_categorie: number
}

export type ModifierAnnoncePayload = Partial<CreerAnnoncePayload>
