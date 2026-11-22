/** Date du jour au format ISO local (AAAA-MM-JJ), sans decalage de fuseau. */
export function aujourdhuiIso(): string {
  const maintenant = new Date()
  const mois = String(maintenant.getMonth() + 1).padStart(2, '0')
  const jour = String(maintenant.getDate()).padStart(2, '0')

  return `${maintenant.getFullYear()}-${mois}-${jour}`
}

/** Convertit une date ISO (AAAA-MM-JJ) en Date locale a minuit. */
export function depuisIso(dateIso: string): Date {
  const [annee, mois, jour] = dateIso.split('-').map(Number)

  return new Date(annee, mois - 1, jour)
}

const formatCourt = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' })
const formatLong = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })

/** "du 12 nov. au 20 nov. 2026" (l'annee n'est repetee que si elle change). */
export function formaterPeriode(debutIso: string, finIso: string): string {
  const debut = depuisIso(debutIso)
  const fin = depuisIso(finIso)

  if (debutIso === finIso) {
    return `le ${formatLong.format(debut)}`
  }

  const formatDebut = debut.getFullYear() === fin.getFullYear() ? formatCourt : formatLong

  return `du ${formatDebut.format(debut)} au ${formatLong.format(fin)}`
}

/** Nombre de jours d'une periode, premier et dernier jour inclus. */
export function nombreDeJours(debutIso: string, finIso: string): number {
  const millisecondesParJour = 24 * 60 * 60 * 1000

  return Math.round((depuisIso(finIso).getTime() - depuisIso(debutIso).getTime()) / millisecondesParJour) + 1
}

/** Convertit une Date locale en date ISO (AAAA-MM-JJ). */
export function versIso(date: Date): string {
  const mois = String(date.getMonth() + 1).padStart(2, '0')
  const jour = String(date.getDate()).padStart(2, '0')

  return `${date.getFullYear()}-${mois}-${jour}`
}

const formatDateHeure = new Intl.DateTimeFormat('fr-FR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  hour: '2-digit',
  minute: '2-digit',
})

/** "mardi 24 novembre à 14:30" a partir d'un horodatage ISO de l'API. */
export function formaterDateHeure(horodatage: string): string {
  return formatDateHeure.format(new Date(horodatage))
}

const formatRelatif = new Intl.RelativeTimeFormat('fr', { numeric: 'auto' })

/** "il y a 5 minutes", "hier"... a partir d'un horodatage ISO de l'API. */
export function formaterIlYa(horodatage: string, maintenant = Date.now()): string {
  const secondes = Math.round((new Date(horodatage).getTime() - maintenant) / 1000)
  const paliers: [Intl.RelativeTimeFormatUnit, number][] = [
    ['day', 86_400],
    ['hour', 3_600],
    ['minute', 60],
  ]

  for (const [unite, duree] of paliers) {
    if (Math.abs(secondes) >= duree) {
      return formatRelatif.format(Math.round(secondes / duree), unite)
    }
  }

  return 'à l’instant'
}
