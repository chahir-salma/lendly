/**
 * Emoji affiche a cote d'une categorie, d'apres son slug. Les categories
 * elles-memes viennent de l'API (gerees en back-office) : une categorie
 * inconnue ici recoit l'emoji par defaut.
 */
const iconesParSlug: Record<string, string> = {
  outillage: '🛠️',
  beaute: '💅',
  jardinage: '🌱',
  fete: '🎉',
  camping: '⛺',
  autre: '📦',
}

export function iconeCategorie(slug: string): string {
  return iconesParSlug[slug] ?? '📦'
}
