import {
  Bell,
  CalendarCheck,
  CalendarClock,
  CalendarPlus,
  CalendarX,
  CheckCheck,
  EyeOff,
  FileWarning,
  FileX,
  Megaphone,
  MessageCircle,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { createElement, useCallback, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useClicDehors } from '../../../hooks/useClicDehors'
import { formaterIlYa } from '../../../lib/dates'
import { extraireMessageErreur } from '../../../lib/erreurs'
import type { Notification, TypeNotification } from '../../../types/notification'
import { useMarquerNotifications, useNombreNonLues, useNotifications } from '../hooks/useNotifications'

const icones: Record<TypeNotification, LucideIcon> = {
  reservation_demandee: CalendarPlus,
  reservation_acceptee: CalendarCheck,
  reservation_refusee: CalendarX,
  reservation_expiree: CalendarClock,
  reservation_annulee: CalendarX,
  litige_ouvert: ShieldAlert,
  nouveau_message: MessageCircle,
  identite_validee: ShieldCheck,
  dossier_a_completer: FileWarning,
  annonce_publiee: Megaphone,
  annonce_refusee: FileX,
  annonce_retiree: EyeOff,
}

/** Cloche de la barre de navigation : badge des non lues et liste deroulante. */
export function ClocheNotifications() {
  const navigate = useNavigate()
  const [ouvert, setOuvert] = useState(false)
  const conteneur = useRef<HTMLDivElement>(null)
  const { data: nonLues = 0 } = useNombreNonLues(true)
  const { data, isLoading, isError, error } = useNotifications(ouvert)
  const { marquerLue, toutLire } = useMarquerNotifications()

  useClicDehors(
    conteneur,
    useCallback(() => setOuvert(false), []),
  )

  const ouvrirNotification = (notification: Notification) => {
    if (!notification.lue) {
      marquerLue.mutate(notification.id)
    }
    setOuvert(false)
    if (notification.lien) {
      navigate(notification.lien)
    }
  }

  return (
    <div className="relative" ref={conteneur}>
      <button
        type="button"
        onClick={() => setOuvert((valeur) => !valeur)}
        aria-haspopup="dialog"
        aria-expanded={ouvert}
        aria-label={nonLues > 0 ? `Notifications, ${nonLues} non lue${nonLues > 1 ? 's' : ''}` : 'Notifications'}
        className="relative inline-flex h-11 w-11 items-center justify-center rounded-full text-ink transition hover:bg-primary-light"
      >
        <Bell size={22} aria-hidden="true" />
        {nonLues > 0 && (
          <span
            aria-hidden="true"
            className="absolute top-1 right-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-cta px-1 text-[11px] font-bold text-white ring-2 ring-bg"
          >
            {nonLues > 99 ? '99+' : nonLues}
          </span>
        )}
      </button>

      {ouvert && (
        <div
          role="dialog"
          aria-label="Notifications"
          className="fixed inset-x-3 top-[4.75rem] z-40 flex max-h-[calc(100svh-6rem)] animate-fade-in flex-col overflow-hidden rounded-2xl border border-border bg-bg shadow-soft-lg sm:absolute sm:inset-x-auto sm:top-[calc(100%+8px)] sm:right-0 sm:w-96"
        >
          <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
            <h2 className="font-sans text-base font-bold tracking-normal text-ink">Notifications</h2>
            {nonLues > 0 && (
              <button
                type="button"
                onClick={() => toutLire.mutate()}
                disabled={toutLire.isPending}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-primary transition hover:bg-primary-light disabled:opacity-60"
              >
                <CheckCheck size={16} aria-hidden="true" />
                Tout marquer comme lu
              </button>
            )}
          </div>

          <div className="overflow-y-auto">
            {isLoading && (
              <div className="flex flex-col gap-2 p-4" aria-hidden="true">
                {[0, 1, 2].map((index) => (
                  <div key={index} className="h-16 animate-pulse rounded-xl bg-surface" />
                ))}
              </div>
            )}

            {isError && (
              <p role="alert" className="p-4 text-sm font-semibold text-error">
                {extraireMessageErreur(error)}
              </p>
            )}

            {data && data.notifications.length === 0 && (
              <div className="flex flex-col items-center px-6 py-10 text-center">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-primary-light text-primary">
                  <Bell size={22} aria-hidden="true" />
                </span>
                <p className="mt-3 font-bold text-ink">Aucune notification</p>
                <p className="mt-1 text-sm text-text-muted">Vos demandes et réservations s’afficheront ici.</p>
              </div>
            )}

            {data && data.notifications.length > 0 && (
              <ul>
                {data.notifications.map((notification) => (
                  <li key={notification.id} className="border-b border-border last:border-b-0">
                    <button
                      type="button"
                      onClick={() => ouvrirNotification(notification)}
                      className={`flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-surface ${notification.lue ? '' : 'bg-primary-light/60'}`}
                    >
                      <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface text-primary">
                        {createElement(icones[notification.type] ?? Bell, { size: 18, 'aria-hidden': true })}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-start justify-between gap-2">
                          <span className={`text-sm text-ink ${notification.lue ? 'font-semibold' : 'font-bold'}`}>
                            {notification.titre}
                          </span>
                          {!notification.lue && (
                            <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-cta">
                              <span className="sr-only">Non lue</span>
                            </span>
                          )}
                        </span>
                        <span className="mt-0.5 line-clamp-2 block text-sm text-text-muted">
                          {notification.contenu}
                        </span>
                        <span className="mt-1 block text-xs text-text-muted">
                          {formaterIlYa(notification.date_creation)}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
