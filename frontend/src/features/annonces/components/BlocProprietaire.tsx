import { BadgeCheck, CalendarDays, MapPin, MessageCircle, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { ProprietaireAnnonce } from '../../../types/annonce'

const formatMoisAnnee = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' })

/** Carte d'identite publique du proprietaire sur la page de detail. */
interface BlocProprietaireProps {
  proprietaire: ProprietaireAnnonce
  /** Lien "Contacter le proprietaire" (absent pour le proprietaire lui-meme). */
  lienContact?: string
}

export function BlocProprietaire({ proprietaire, lienContact }: BlocProprietaireProps) {
  const nombreAvis = proprietaire.nombre_avis ?? 0

  return (
    <div className="flex flex-col gap-5 rounded-3xl border border-border bg-bg p-6 sm:flex-row sm:items-center">
      <span className="inline-flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-navy font-display text-2xl font-bold text-white">
        {proprietaire.prenom[0]}
        {proprietaire.nom[0]}
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-2 text-lg font-bold text-ink">
          Proposé par {proprietaire.prenom} {proprietaire.nom}
          {proprietaire.verifie && (
            <span className="inline-flex items-center gap-1 rounded-full bg-primary-light px-2.5 py-0.5 text-xs font-bold text-primary">
              <BadgeCheck size={14} aria-hidden="true" />
              Identité vérifiée
            </span>
          )}
        </p>
        <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-text-muted">
          {proprietaire.ville && (
            <li className="inline-flex items-center gap-1.5">
              <MapPin size={15} aria-hidden="true" />
              {proprietaire.ville}
            </li>
          )}
          {proprietaire.membre_depuis && (
            <li className="inline-flex items-center gap-1.5">
              <CalendarDays size={15} aria-hidden="true" />
              Membre depuis {formatMoisAnnee.format(new Date(proprietaire.membre_depuis))}
            </li>
          )}
          <li className="inline-flex items-center gap-1.5">
            <Star size={15} className={nombreAvis > 0 ? 'fill-accent text-accent' : ''} aria-hidden="true" />
            {nombreAvis > 0 && proprietaire.note_moyenne !== null && proprietaire.note_moyenne !== undefined
              ? `${proprietaire.note_moyenne.toLocaleString('fr-FR')} · ${nombreAvis} avis`
              : 'Pas encore d’avis'}
          </li>
        </ul>
      </div>
      {lienContact && (
        <Link
          to={lienContact}
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full border-2 border-primary px-5 font-bold text-primary no-underline transition hover:bg-navy hover:text-white"
        >
          <MessageCircle size={18} aria-hidden="true" />
          Contacter le propriétaire
        </Link>
      )}
    </div>
  )
}
