import { BadgeCheck, CalendarDays, MapPin, MessageCircle, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { ProprietaireAnnonce } from '../../../types/annonce'

const formatMoisAnnee = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' })

interface BlocProprietaireProps {
  proprietaire: ProprietaireAnnonce
  /** Lien "Contacter le proprietaire" (absent pour le proprietaire lui-meme). */
  lienContact?: string
}

/** Carte d'identite publique du proprietaire sur la page de detail. */
export function BlocProprietaire({ proprietaire, lienContact }: BlocProprietaireProps) {
  const nombreAvis = proprietaire.nombre_avis ?? 0
  const note = proprietaire.note_moyenne

  const reperes = [
    {
      icone: Star,
      libelle: 'Avis',
      valeur:
        nombreAvis > 0 && note != null ? `${note.toLocaleString('fr-FR')} · ${nombreAvis} avis` : 'Pas encore d’avis',
    },
    proprietaire.membre_depuis && {
      icone: CalendarDays,
      libelle: 'Membre depuis',
      valeur: formatMoisAnnee.format(new Date(proprietaire.membre_depuis)),
    },
    proprietaire.ville && { icone: MapPin, libelle: 'Ville', valeur: proprietaire.ville },
  ].filter(Boolean) as { icone: typeof Star; libelle: string; valeur: string }[]

  return (
    <div className="rounded-3xl border border-border bg-bg p-6 shadow-soft sm:p-7">
      <div className="flex items-center gap-4">
        <span className="relative inline-flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-navy font-display text-2xl font-bold text-white">
          {proprietaire.prenom[0]}
          {proprietaire.nom[0]}
          {proprietaire.verifie && (
            <span className="absolute -right-0.5 -bottom-0.5 inline-flex h-6 w-6 items-center justify-center rounded-full bg-bg text-primary">
              <BadgeCheck size={18} aria-hidden="true" />
            </span>
          )}
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-text-muted">Proposé par</p>
          <p className="font-display text-2xl leading-tight font-bold text-ink">
            {proprietaire.prenom} {proprietaire.nom}
          </p>
          {proprietaire.verifie && (
            <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
              <BadgeCheck size={15} aria-hidden="true" />
              Identité vérifiée
            </p>
          )}
        </div>
      </div>

      <dl className="mt-6 grid gap-3 sm:grid-cols-3">
        {reperes.map(({ icone: Icone, libelle, valeur }) => (
          <div key={libelle} className="rounded-2xl bg-bg-subtle px-4 py-3">
            <dt className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-text-muted uppercase">
              <Icone size={13} aria-hidden="true" />
              {libelle}
            </dt>
            <dd className="mt-1 text-sm font-semibold text-ink first-letter:uppercase">{valeur}</dd>
          </div>
        ))}
      </dl>

      {lienContact && (
        <Link
          to={lienContact}
          className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border-2 border-primary px-5 font-bold text-primary no-underline transition hover:border-navy hover:bg-navy hover:text-white sm:w-auto"
        >
          <MessageCircle size={18} aria-hidden="true" />
          Contacter le propriétaire
        </Link>
      )}
    </div>
  )
}
