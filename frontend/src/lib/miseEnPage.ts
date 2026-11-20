/**
 * Conteneur commun a tout le site : contenu sur presque toute la largeur
 * de l'ecran (plafonne a 1536 px pour rester lisible sur grand ecran),
 * avec des marges laterales qui grandissent avec l'ecran.
 */
export const CONTENEUR = 'mx-auto w-full max-w-screen-2xl px-4 sm:px-6 lg:px-10'

/** Villes proposees en suggestion dans les champs de localisation. */
export const VILLES_SUGGEREES = [
  'Casablanca',
  'Rabat',
  'Marrakech',
  'Fès',
  'Tanger',
  'Agadir',
  'Meknès',
  'Oujda',
  'Kénitra',
  'Tétouan',
] as const
