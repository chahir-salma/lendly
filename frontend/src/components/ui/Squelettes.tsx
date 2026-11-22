import { Chargement, Skeleton } from './Skeleton'
import { cx } from './classes'

/**
 * Squelettes de chargement qui ont la forme du contenu final : la page ne
 * "saute" pas quand les donnees arrivent.
 */

/** Une carte d'annonce : image 4/3, titre, ville, prix. */
export function SqueletteCarteAnnonce() {
  return (
    <div>
      <Skeleton className="aspect-[4/3] rounded-2xl" />
      <Skeleton className="mt-3 h-4 w-3/4" />
      <Skeleton className="mt-2 h-3 w-1/2" />
      <Skeleton className="mt-3 h-5 w-1/3" />
    </div>
  )
}

/** Grille de cartes d'annonces. */
export function SqueletteGrilleAnnonces({
  nombre = 8,
  className,
  classeGrille = 'sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
}: {
  nombre?: number
  className?: string
  /** Colonnes, identiques a la grille reelle. */
  classeGrille?: string
}) {
  return (
    <Chargement libelle="Chargement des annonces…" className={className}>
      <div className={cx('grid grid-cols-1 gap-x-6 gap-y-10', classeGrille)}>
        {Array.from({ length: nombre }, (_, index) => (
          <SqueletteCarteAnnonce key={index} />
        ))}
      </div>
    </Chargement>
  )
}

/** Rangee horizontale de cartes (accueil). */
export function SqueletteRangeeAnnonces() {
  return (
    <div className="flex gap-5 overflow-hidden" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((index) => (
        <div key={index} className="w-64 shrink-0 sm:w-72">
          <SqueletteCarteAnnonce />
        </div>
      ))}
    </div>
  )
}

/** Page de detail : fil d'Ariane, titre, galerie, colonne de reservation. */
export function SqueletteDetailAnnonce() {
  return (
    <Chargement libelle="Chargement de l’annonce…">
      <Skeleton className="mb-6 h-5 w-40" />
      <Skeleton className="h-10 w-2/3 rounded-2xl" />
      <Skeleton className="mt-3 mb-8 h-5 w-32" />
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="flex flex-col gap-8">
          <Skeleton className="aspect-[16/10] rounded-3xl" />
          <Skeleton className="h-28 rounded-3xl" />
          <div className="flex flex-col gap-3">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-11/12" />
            <Skeleton className="h-4 w-4/5" />
          </div>
        </div>
        <Skeleton className="hidden h-[32rem] rounded-3xl lg:block" />
      </div>
    </Chargement>
  )
}

/** Liste de lignes de reservation (vignette, textes, montants). */
export function SqueletteListeReservations({
  nombre = 3,
  avecMontants = false,
}: {
  nombre?: number
  avecMontants?: boolean
}) {
  return (
    <Chargement libelle="Chargement des réservations…" className="flex flex-col gap-4">
      {Array.from({ length: nombre }, (_, index) => (
        <div
          key={index}
          className="flex flex-col gap-5 rounded-3xl border border-border bg-bg p-5 sm:p-6 lg:flex-row lg:items-center"
        >
          <Skeleton className="h-28 w-full shrink-0 rounded-2xl lg:h-24 lg:w-32" />
          <div className="flex flex-1 flex-col gap-2.5">
            <Skeleton className="h-6 w-28 rounded-full" />
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-4 w-1/2" />
          </div>
          {avecMontants && <Skeleton className="h-24 w-full rounded-2xl lg:w-64" />}
        </div>
      ))}
    </Chargement>
  )
}

/** Liste de conversations. */
export function SqueletteConversations() {
  return (
    <Chargement libelle="Chargement des conversations…" className="flex flex-col gap-1 p-2">
      {[0, 1, 2, 3].map((index) => (
        <div key={index} className="flex items-center gap-3 p-3">
          <Skeleton className="h-12 w-12 shrink-0 rounded-xl" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-3 w-1/3" />
            <Skeleton className="h-3 w-4/5" />
          </div>
        </div>
      ))}
    </Chargement>
  )
}

/** Bulles de messages alternees. */
export function SqueletteMessages() {
  const bulles = ['w-2/3', 'ml-auto w-1/2', 'w-3/5', 'ml-auto w-2/5']

  return (
    <Chargement libelle="Chargement des messages…" className="flex flex-col gap-3 py-2">
      {bulles.map((classe, index) => (
        <Skeleton key={index} className={cx('h-14 rounded-2xl', classe)} />
      ))}
    </Chargement>
  )
}

/** Lignes de notification (icone, titre, texte). */
export function SqueletteNotifications() {
  return (
    <Chargement libelle="Chargement des notifications…" className="flex flex-col">
      {[0, 1, 2].map((index) => (
        <div key={index} className="flex items-start gap-3 px-4 py-3">
          <Skeleton className="h-9 w-9 shrink-0 rounded-full" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-1/4" />
          </div>
        </div>
      ))}
    </Chargement>
  )
}

/** Formulaire : libelles et champs. */
export function SqueletteFormulaire({ champs = 4 }: { champs?: number }) {
  return (
    <div className="flex flex-col gap-5" aria-hidden="true">
      {Array.from({ length: champs }, (_, index) => (
        <div key={index} className="flex flex-col gap-2">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-12 w-full" />
        </div>
      ))}
      <Skeleton className="h-12 w-full rounded-full" />
    </div>
  )
}

/** Profil : en-tete avec photo, puis cartes de formulaire. */
export function SqueletteProfil() {
  return (
    <Chargement libelle="Chargement du profil…">
      <div className="mb-8 flex items-center gap-4">
        <Skeleton className="h-20 w-20 shrink-0 rounded-full" />
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-32" />
        </div>
      </div>
      <div className="flex flex-col gap-6">
        <div className="rounded-3xl border border-border p-6">
          <SqueletteFormulaire champs={3} />
        </div>
      </div>
    </Chargement>
  )
}
