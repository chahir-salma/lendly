import { z } from 'zod'

/**
 * Champs "type de compte" partages par l'inscription et le profil.
 * Regle de gestion 3 : un professionnel a un secteur, un particulier non.
 */
export const champsTypeCompte = {
  type_compte: z.enum(['particulier', 'professionnel'], { message: 'Choisissez un type de compte.' }),
  id_secteur: z.string().optional(),
}

export function verifierSecteur(
  donnees: { type_compte: 'particulier' | 'professionnel'; id_secteur?: string },
  contexte: z.RefinementCtx,
) {
  if (donnees.type_compte === 'professionnel' && !donnees.id_secteur) {
    contexte.addIssue({
      code: 'custom',
      message: 'Choisissez votre secteur d’activité.',
      path: ['id_secteur'],
    })
  }
}

/** Convertit les valeurs du formulaire en donnees pour l'API. */
export function versApiTypeCompte(donnees: { type_compte: 'particulier' | 'professionnel'; id_secteur?: string }) {
  return {
    type_compte: donnees.type_compte,
    id_secteur: donnees.type_compte === 'professionnel' && donnees.id_secteur ? Number(donnees.id_secteur) : null,
  }
}
