import { z } from 'zod'

/**
 * Schema commun a la creation et a la modification d'une annonce.
 * Lendly est une plateforme de location payante : le prix par jour est
 * obligatoire et strictement positif.
 */
export const schemaAnnonce = z.object({
  titre: z.string().trim().min(1, 'Le titre est requis.').max(255),
  description: z.string().trim().min(1, 'La description est requise.'),
  prix_par_jour: z.coerce
    .number({ message: 'Le prix par jour est requis.' })
    .gt(0, 'Le prix par jour doit être supérieur à 0.')
    .max(999999.99, 'Prix trop élevé.'),
  ville: z.string().trim().optional(),
  // Adresse exacte facultative, jamais publique.
  quartier: z.string().trim().max(255).optional(),
  adresse: z.string().trim().max(255).optional(),
  // Position exacte (repere sur la carte), facultative.
  latitude: z.number().min(-90).max(90).nullable().optional(),
  longitude: z.number().min(-180).max(180).nullable().optional(),
  id_categorie: z.coerce.number().min(1, 'La catégorie est requise.'),
})

export type FormulaireAnnonceSaisie = z.input<typeof schemaAnnonce>
export type FormulaireAnnonce = z.output<typeof schemaAnnonce>

export const classeChampAnnonce =
  'min-h-11 rounded-xl border border-border bg-bg px-3 text-text transition focus:border-primary focus:ring-4 focus:ring-primary-light focus:outline-none'
