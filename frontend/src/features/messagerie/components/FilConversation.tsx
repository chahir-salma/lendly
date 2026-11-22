import { ArrowLeft, CheckCheck, ImageOff, MapPin } from 'lucide-react'
import { useEffect, useMemo, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ErrorState, Skeleton, SqueletteMessages } from '../../../components/ui'
import { extraireMessageErreur } from '../../../lib/erreurs'
import type { Message } from '../../../types/messagerie'
import { useConversation, useEnvoyerMessage, useMarquerLus, useMessages } from '../hooks/useMessagerie'
import { decouperLiens, formaterHeure, grouperParJour } from '../lib/messages'
import { Composeur } from './Composeur'

function TexteAvecLiens({ texte, classeLien }: { texte: string; classeLien: string }) {
  return (
    <>
      {decouperLiens(texte).map((morceau, index) =>
        morceau.lien ? (
          <a key={index} href={morceau.texte} target="_blank" rel="noopener noreferrer" className={classeLien}>
            Voir sur la carte
          </a>
        ) : (
          <span key={index}>{morceau.texte}</span>
        ),
      )}
    </>
  )
}

function Bulle({ message, afficherLu }: { message: Message; afficherLu: boolean }) {
  if (message.est_systeme) {
    return (
      <li className="my-2 flex justify-center">
        <div className="max-w-md rounded-2xl bg-sky px-4 py-3 text-sm text-sky-ink">
          <p className="mb-1 flex items-center gap-1.5 font-bold">
            <MapPin size={16} aria-hidden="true" />
            Message automatique
          </p>
          <p className="whitespace-pre-line">
            <TexteAvecLiens texte={message.contenu} classeLien="font-semibold underline" />
          </p>
          <p className="mt-1 text-right text-xs opacity-80">{formaterHeure(message.date_envoi)}</p>
        </div>
      </li>
    )
  }

  return (
    <li className={`flex flex-col ${message.de_moi ? 'items-end' : 'items-start'}`}>
      <div
        className={`max-w-[85%] rounded-2xl px-4 py-2.5 sm:max-w-[70%] ${
          message.de_moi ? 'rounded-br-md bg-navy text-white' : 'rounded-bl-md bg-surface text-ink'
        }`}
      >
        <p className="break-words whitespace-pre-line">
          <TexteAvecLiens texte={message.contenu} classeLien="underline" />
        </p>
        <p className={`mt-0.5 text-right text-[11px] ${message.de_moi ? 'text-white/75' : 'text-text-muted'}`}>
          {formaterHeure(message.date_envoi)}
        </p>
      </div>
      {afficherLu && (
        <p className="mt-1 inline-flex items-center gap-1 text-xs text-text-muted">
          <CheckCheck size={14} aria-hidden="true" />
          Lu
        </p>
      )}
    </li>
  )
}

/** Fil d'une conversation : en-tete, messages par jour, saisie. */
export function FilConversation({ idConversation }: { idConversation: number }) {
  const conversation = useConversation(idConversation)
  const messages = useMessages(idConversation)
  const envoi = useEnvoyerMessage(idConversation)
  const lecture = useMarquerLus(idConversation)
  const finDuFil = useRef<HTMLDivElement>(null)

  // Pages du plus recent au plus ancien : on remet dans l'ordre chronologique.
  const chronologiques = useMemo(
    () => (messages.data?.pages.flatMap((page) => page.messages) ?? []).slice().reverse(),
    [messages.data],
  )
  const groupes = useMemo(() => grouperParJour(chronologiques), [chronologiques])
  const dernier = chronologiques[chronologiques.length - 1]
  const dernierDeMoi = [...chronologiques].reverse().find((message) => message.de_moi && !message.est_systeme)
  const aDesNonLus = chronologiques.some((message) => !message.de_moi && message.lu_le === null)

  // Descend en bas du fil a l'ouverture et a chaque nouveau message (pas au
  // chargement des messages plus anciens).
  useEffect(() => {
    finDuFil.current?.scrollIntoView({ block: 'end' })
  }, [dernier?.id])

  // Marque comme lus les messages recus, des qu'ils sont affiches.
  const { mutate: marquerLus, isPending: lectureEnCours } = lecture
  useEffect(() => {
    if (aDesNonLus && !lectureEnCours) {
      marquerLus()
    }
  }, [aDesNonLus, lectureEnCours, marquerLus])

  if (conversation.isError || messages.isError) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 p-6">
        <ErrorState
          titre="Conversation indisponible"
          erreur={conversation.error ?? messages.error}
          onReessayer={() => {
            void conversation.refetch()
            void messages.refetch()
          }}
          enCours={conversation.isFetching || messages.isFetching}
        />
        <Link to="/messages" className="font-bold text-primary">
          Retour aux messages
        </Link>
      </div>
    )
  }

  const infos = conversation.data

  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className="flex items-center gap-3 border-b border-border px-3 py-2.5">
        <Link
          to="/messages"
          aria-label="Retour aux conversations"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink transition hover:bg-primary-light lg:hidden"
        >
          <ArrowLeft size={20} aria-hidden="true" />
        </Link>
        {infos ? (
          <Link to={`/annonces/${infos.annonce.id}`} className="flex min-w-0 flex-1 items-center gap-3 no-underline">
            <span className="h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-surface">
              {infos.annonce.photo ? (
                <img src={infos.annonce.photo} alt="" className="h-full w-full object-cover" />
              ) : (
                <span className="flex h-full w-full items-center justify-center text-text-muted">
                  <ImageOff size={16} aria-hidden="true" />
                </span>
              )}
            </span>
            <span className="min-w-0">
              <span className="block truncate font-bold text-ink">
                {infos.interlocuteur.prenom} {infos.interlocuteur.nom}
              </span>
              <span className="block truncate text-sm text-text-muted">
                {infos.mon_role === 'proprietaire' ? 'Intéressé par' : 'Propriétaire de'} « {infos.annonce.titre} »
              </span>
            </span>
          </Link>
        ) : (
          <div className="flex flex-1 items-center gap-3" aria-hidden="true">
            <Skeleton className="h-11 w-11 rounded-xl" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-48" />
            </div>
          </div>
        )}
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-4 sm:px-5" aria-live="polite">
        {messages.isLoading && <SqueletteMessages />}

        {messages.hasNextPage && (
          <div className="mb-4 flex justify-center">
            <button
              type="button"
              onClick={() => messages.fetchNextPage()}
              disabled={messages.isFetchingNextPage}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-4 text-sm font-semibold text-text transition hover:bg-surface disabled:opacity-60"
            >
              {messages.isFetchingNextPage ? 'Chargement…' : 'Messages précédents'}
            </button>
          </div>
        )}

        {groupes.map((groupe) => (
          <section key={groupe.jour} aria-label={groupe.jour}>
            <p className="my-3 text-center text-xs font-semibold text-text-muted first-letter:uppercase">
              {groupe.jour}
            </p>
            <ul className="flex flex-col gap-2">
              {groupe.messages.map((message) => (
                <Bulle
                  key={message.id}
                  message={message}
                  afficherLu={message.id === dernierDeMoi?.id && message.lu_le !== null}
                />
              ))}
            </ul>
          </section>
        ))}
        <div ref={finDuFil} />
      </div>

      <Composeur
        enCours={envoi.isPending}
        erreur={envoi.error ? extraireMessageErreur(envoi.error) : null}
        onEnvoyer={(contenu, apresEnvoi) => envoi.mutate(contenu, { onSuccess: apresEnvoi })}
      />
    </div>
  )
}
