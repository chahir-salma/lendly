import type { StatutKyc, TypeCompte } from './utilisateur'

export type PieceKyc = 'cin_recto' | 'cin_verso' | 'selfie' | 'justificatif_activite'

export interface EtatVerification {
  statut_kyc: StatutKyc
  type_compte: TypeCompte
  /** Pieces attendues pour le prochain depot (toutes, ou celles a renvoyer). */
  pieces_a_deposer: PieceKyc[]
  dernier_dossier: {
    statut: StatutKyc
    date_soumission: string
    date_decision: string | null
    motif_a_completer: string | null
    pieces_a_completer: PieceKyc[] | null
  } | null
}
