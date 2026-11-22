import { CalendarRange, Check, Clock, Gift, ImageOff, Inbox, UserRound, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { FormError } from '../../../components/FormError'
import { Layout } from '../../../components/Layout'
import { useMaintenant } from '../../../hooks/useMaintenant'
import { formaterPeriode } from '../../../lib/dates'
import { extraireMessageErreur } from '../../../lib/erreurs'
import { formaterMontant } from '../../../lib/prix'
import type { OffreLancement, Reservation } from '../../../types/reservation'
import { AdresseRemise } from '../components/AdresseRemise'
import { useAnnulerReservation, useDemandesRecues, useRepondreReservation } from '../hooks/useReservations'
import { messageConfirmationAnnulation, resumeAnnulation } from '../lib/annulation'
import { classeStatutReservation, libellesStatutReservation } from '../lib/statuts'

/** "13 h 20" ou "45 min" a partir d'une duree en millisecondes. */
function formaterDuree(millisecondes: number): string {
  const minutes = Math.max(0, Math.floor(millisecondes / 60_000))
  const heures = Math.floor(minutes / 60)

  return heures > 0 ? `${heures} h ${String(minutes % 60).padStart(2, '0')}` : `${minutes} min`
}

interface CarteDemandeProps {
  reservation: Reservation
  maintenant: number
}

function CarteDemande({ reservation, maintenant }: CarteDemandeProps) {
  const { accepter, refuser } = useRepondreReservation()
  const annulation = useAnnulerReservation()
  const resume = resumeAnnulation(reservation, 'proprietaire')
  const annonce = reservation.annonce
  const enAttente = reservation.statut === 'en_attente'
  const resteMs = reservation.date_limite_reponse ? new Date(reservation.date_limite_reponse).getTime() - maintenant : 0
  const urgent = enAttente && resteMs < 3 * 60 * 60 * 1000
  const montantProprietaire = Number(reservation.prix_total) - Number(reservation.montant_commission)
  const occupe =
    (accepter.isPending && accepter.variables === reservation.id) ||
    (refuser.isPending && refuser.variables === reservation.id)
  const erreur =
    (accepter.variables === reservation.id ? accepter.error : null) ??
    (refuser.variables === reservation.id ? refuser.error : null)

  const onRefuser = () => {
    if (window.confirm(`Refuser la demande de ${reservation.emprunteur?.prenom ?? 'ce membre'} ?`)) {
      refuser.mutate(reservation.id)
    }
  }

  return (
    <li className="rounded-3xl border border-border bg-bg p-5 shadow-soft sm:p-6">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center">
        <Link
          to={annonce ? `/annonces/${annonce.id}` : '#'}
          className="block h-28 w-full shrink-0 overflow-hidden rounded-2xl bg-surface lg:h-24 lg:w-32"
        >
          {annonce?.photo ? (
            <img src={annonce.photo} alt="" className="h-full w-full object-cover" />
          ) : (
            <span className="flex h-full w-full items-center justify-center text-text-muted">
              <ImageOff size={24} aria-hidden="true" />
            </span>
          )}
        </Link>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className={classeStatutReservation(reservation.statut)}>
              {libellesStatutReservation[reservation.statut]}
            </span>
            {enAttente && reservation.date_limite_reponse && (
              <span
                className={`inline-flex items-center gap-1.5 text-sm font-bold ${urgent ? 'text-error' : 'text-butter-ink'}`}
              >
                <Clock size={15} aria-hidden="true" />
                {resteMs > 0 ? `Il reste ${formaterDuree(resteMs)} pour répondre` : 'Délai dépassé'}
              </span>
            )}
          </div>
          <h3 className="mt-2 truncate font-sans text-lg font-bold tracking-normal text-ink">
            {annonce?.titre ?? 'Annonce'}
          </h3>
          <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-text-muted">
            <span className="inline-flex items-center gap-1.5">
              <UserRound size={15} aria-hidden="true" />
              {reservation.emprunteur ? `${reservation.emprunteur.prenom} ${reservation.emprunteur.nom}` : 'Membre'}
            </span>
            <span className="inline-flex items-center gap-1.5 first-letter:uppercase">
              <CalendarRange size={15} aria-hidden="true" />
              {formaterPeriode(reservation.date_debut, reservation.date_fin)} · {reservation.nombre_jours} jour
              {reservation.nombre_jours > 1 ? 's' : ''}
            </span>
          </p>
        </div>

        <dl className="shrink-0 rounded-2xl bg-surface px-4 py-3 text-sm lg:w-64">
          <div className="flex justify-between gap-4">
            <dt className="text-text-muted">Payé par le locataire</dt>
            <dd className="text-text">{formaterMontant(reservation.prix_total)}</dd>
          </div>
          {reservation.commission_offerte ? (
            <div className="flex justify-between gap-4">
              <dt className="inline-flex items-center gap-1 font-semibold text-mint-ink">
                <Gift size={14} aria-hidden="true" />
                Commission offerte
              </dt>
              <dd className="text-mint-ink">{formaterMontant(0)}</dd>
            </div>
          ) : (
            <div className="flex justify-between gap-4">
              <dt className="text-text-muted">
                Commission{reservation.commission_estimee ? ' estimée' : ''} ({Number(reservation.taux_commission)} %)
              </dt>
              <dd className="text-text">− {formaterMontant(reservation.montant_commission)}</dd>
            </div>
          )}
          <div className="mt-1 flex justify-between gap-4 border-t border-border pt-1 font-bold text-ink">
            <dt>{reservation.commission_estimee ? 'Vous recevrez' : 'Vous recevez'}</dt>
            <dd>
              {formaterMontant(montantProprietaire)}
              {reservation.commission_offerte && <span className="font-semibold text-text-muted"> (100 %)</span>}
            </dd>
          </div>
          {reservation.commission_estimee && (
            <p className="mt-1 text-xs text-text-muted">Estimation : montant définitif fixé à l’acceptation.</p>
          )}
        </dl>
      </div>

      {reservation.adresse_remise && <AdresseRemise adresse={reservation.adresse_remise} />}
      {resume && <p className="mt-4 text-sm font-semibold text-text-muted">{resume}</p>}

      {reservation.statut === 'acceptee' && (
        <div className="mt-5 flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-end">
          {annulation.error && (
            <p role="alert" className="text-sm font-semibold text-error">
              {extraireMessageErreur(annulation.error)}
            </p>
          )}
          <button
            type="button"
            onClick={() => {
              if (window.confirm(messageConfirmationAnnulation(reservation, 'proprietaire'))) {
                annulation.mutate(reservation.id)
              }
            }}
            disabled={annulation.isPending}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border-2 border-border px-6 font-bold text-text transition hover:border-error hover:text-error disabled:opacity-50"
          >
            <X size={18} aria-hidden="true" />
            Annuler la réservation
          </button>
        </div>
      )}

      {enAttente && (
        <div className="mt-5 flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-end">
          <FormError message={erreur ? extraireMessageErreur(erreur) : null} />
          <button
            type="button"
            onClick={onRefuser}
            disabled={occupe}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border-2 border-border px-6 font-bold text-text transition hover:border-error hover:text-error disabled:opacity-50"
          >
            <X size={18} aria-hidden="true" />
            Refuser
          </button>
          <button
            type="button"
            onClick={() => accepter.mutate(reservation.id)}
            disabled={occupe}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-cta px-6 font-bold text-white transition hover:bg-cta-hover disabled:opacity-50"
          >
            <Check size={18} aria-hidden="true" />
            {accepter.isPending && accepter.variables === reservation.id ? 'Acceptation…' : 'Accepter'}
          </button>
        </div>
      )}
    </li>
  )
}

/** Bandeau de l'offre de lancement, tant qu'il reste des reservations sans commission. */
function BandeauOffre({ offre }: { offre: OffreLancement }) {
  if (offre.restantes === 0) {
    return null
  }

  return (
    <div className="mb-10 flex items-start gap-4 rounded-3xl bg-mint px-5 py-4 text-mint-ink sm:items-center">
      <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-bg">
        <Gift size={22} aria-hidden="true" />
      </span>
      <p className="text-sm sm:text-base">
        <strong>Offre de lancement :</strong> vos {offre.quota} premières réservations sont sans commission. Il vous en
        reste <strong>{offre.restantes}</strong>.
      </p>
    </div>
  )
}

interface SectionProps {
  titre: string
  description?: string
  reservations: Reservation[]
  maintenant: number
}

function Section({ titre, description, reservations, maintenant }: SectionProps) {
  if (reservations.length === 0) {
    return null
  }

  return (
    <section className="mb-12">
      <h2 className="text-2xl font-bold">
        {titre} <span className="font-sans text-base font-semibold text-text-muted">({reservations.length})</span>
      </h2>
      {description && <p className="mt-1 text-sm text-text-muted">{description}</p>}
      <ul className="mt-5 flex flex-col gap-4">
        {reservations.map((reservation) => (
          <CarteDemande key={reservation.id} reservation={reservation} maintenant={maintenant} />
        ))}
      </ul>
    </section>
  )
}

export function DemandesRecues() {
  const { data, isLoading } = useDemandesRecues()
  const reservations = data?.reservations
  const maintenant = useMaintenant()

  const aTraiter = reservations?.filter((r) => r.statut === 'en_attente') ?? []
  const aVenir = reservations?.filter((r) => r.statut === 'acceptee' || r.statut === 'en_cours') ?? []
  const historique = reservations?.filter((r) => !['en_attente', 'acceptee', 'en_cours'].includes(r.statut)) ?? []

  return (
    <Layout wide>
      <div className="mx-auto max-w-5xl">
        <h1 className="text-3xl font-bold sm:text-4xl">Demandes reçues</h1>
        <p className="mt-2 mb-10 text-text-muted">
          Les demandes de location de vos objets. Répondez avant la limite indiquée sur chaque demande : passé ce délai,
          elle expire.
        </p>

        {data && <BandeauOffre offre={data.offreLancement} />}

        {isLoading && (
          <div className="flex flex-col gap-4" aria-hidden="true">
            {[0, 1].map((index) => (
              <div key={index} className="h-40 animate-pulse rounded-3xl bg-surface" />
            ))}
          </div>
        )}

        {reservations && reservations.length === 0 && (
          <div className="flex flex-col items-center rounded-3xl border border-dashed border-border px-6 py-16 text-center">
            <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary-light text-primary">
              <Inbox size={28} aria-hidden="true" />
            </span>
            <h2 className="mt-5 text-2xl font-bold">Aucune demande pour l’instant</h2>
            <p className="mt-2 max-w-md text-text-muted">
              Ajoutez des disponibilités à vos annonces pour recevoir vos premières demandes.
            </p>
            <Link
              to="/mes-annonces"
              className="mt-6 inline-flex min-h-12 items-center rounded-full bg-navy px-6 font-bold text-white no-underline transition hover:bg-primary-hover"
            >
              Mes annonces
            </Link>
          </div>
        )}

        <Section titre="À traiter" reservations={aTraiter} maintenant={maintenant} />
        <Section
          titre="À venir"
          description="Réservations acceptées : l’objet est bloqué sur ces dates."
          reservations={aVenir}
          maintenant={maintenant}
        />
        <Section titre="Historique" reservations={historique} maintenant={maintenant} />
      </div>
    </Layout>
  )
}
