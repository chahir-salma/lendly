import { ImageOff, MessageCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { extraireMessageErreur } from '../../../lib/erreurs'
import type { Conversation } from '../../../types/messagerie'
import { useConversations } from '../hooks/useMessagerie'
import { horodatageCourt } from '../lib/messages'

function apercu(conversation: Conversation): string {
  const dernier = conversation.dernier_message
  if (!dernier) return ''
  if (dernier.est_systeme) return 'Réservation acceptée : adresse de remise partagée'

  return `${dernier.de_moi ? 'Vous : ' : ''}${dernier.contenu}`
}

/** Liste des conversations, la plus recente en haut. */
export function ListeConversations({ idActive }: { idActive: number | null }) {
  const { data, isLoading, isError, error } = useConversations()

  if (isLoading) {
    return (
      <div className="flex flex-col gap-2 p-3" aria-hidden="true">
        {[0, 1, 2, 3].map((index) => (
          <div key={index} className="h-20 animate-pulse rounded-2xl bg-surface" />
        ))}
      </div>
    )
  }

  if (isError) {
    return (
      <p role="alert" className="p-4 text-sm font-semibold text-error">
        {extraireMessageErreur(error)}
      </p>
    )
  }

  if (!data || data.conversations.length === 0) {
    return (
      <div className="flex flex-col items-center px-6 py-14 text-center">
        <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-primary-light text-primary">
          <MessageCircle size={26} aria-hidden="true" />
        </span>
        <p className="mt-4 font-bold text-ink">Aucune conversation</p>
        <p className="mt-1 max-w-xs text-sm text-text-muted">
          Pour poser une question sur un objet, utilisez « Contacter le propriétaire » sur son annonce.
        </p>
        <Link
          to="/annonces"
          className="mt-5 inline-flex min-h-11 items-center rounded-full bg-navy px-5 font-bold text-white no-underline transition hover:bg-primary-hover"
        >
          Voir les annonces
        </Link>
      </div>
    )
  }

  return (
    <ul className="flex flex-col gap-1 p-2">
      {data.conversations.map((conversation) => {
        const active = conversation.id === idActive
        const nonLu = conversation.non_lus > 0

        return (
          <li key={conversation.id}>
            <Link
              to={`/messages/${conversation.id}`}
              aria-current={active ? 'page' : undefined}
              className={`flex min-h-11 items-center gap-3 rounded-2xl p-3 no-underline transition ${active ? 'bg-primary-light' : 'hover:bg-surface'}`}
            >
              <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-surface">
                {conversation.annonce.photo ? (
                  <img src={conversation.annonce.photo} alt="" className="h-full w-full object-cover" />
                ) : (
                  <span className="flex h-full w-full items-center justify-center text-text-muted">
                    <ImageOff size={18} aria-hidden="true" />
                  </span>
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-2">
                  <span className={`truncate text-sm text-ink ${nonLu ? 'font-bold' : 'font-semibold'}`}>
                    {conversation.interlocuteur.prenom} {conversation.interlocuteur.nom}
                  </span>
                  {conversation.dernier_message && (
                    <span className="shrink-0 text-xs text-text-muted">
                      {horodatageCourt(conversation.dernier_message.date_envoi)}
                    </span>
                  )}
                </span>
                <span className="block truncate text-xs text-text-muted">{conversation.annonce.titre}</span>
                <span className="mt-0.5 flex items-center justify-between gap-2">
                  <span className={`truncate text-sm ${nonLu ? 'font-semibold text-ink' : 'text-text-muted'}`}>
                    {apercu(conversation)}
                  </span>
                  {nonLu && (
                    <span className="inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-cta px-1.5 text-[11px] font-bold text-white">
                      {conversation.non_lus}
                      <span className="sr-only"> message(s) non lu(s)</span>
                    </span>
                  )}
                </span>
              </span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
