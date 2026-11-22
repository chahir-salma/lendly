import { CalendarRange, Clock, ImageOff, MapPin, Search, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Layout } from '../../../components/Layout'
import { EmptyState, ErrorState, SqueletteListeReservations, classesBouton } from '../../../components/ui'
import { formaterDateHeure, formaterPeriode } from '../../../lib/dates'
import { extraireMessageErreur } from '../../../lib/erreurs'
import { formaterMontant } from '../../../lib/prix'
import type { Reservation } from '../../../types/reservation'
import { AdresseRemise } from '../components/AdresseRemise'
import { useAnnulerReservation, useMesReservations } from '../hooks/useReservations'
import { annulable, messageConfirmationAnnulation, resumeAnnulation } from '../lib/annulation'
import { classeStatutReservation, libellesStatutReservation } from '../lib/statuts'

function LigneReservation({ reservation }: { reservation: Reservation }) {
  const annonce = reservation.annonce
  const annulation = useAnnulerReservation()
  const resume = resumeAnnulation(reservation, 'emprunteur')

  const onAnnuler = () => {
    if (window.confirm(messageConfirmationAnnulation(reservation, 'emprunteur'))) {
      annulation.mutate(reservation.id)
    }
  }

  return (
    <li className="flex flex-col gap-4 rounded-3xl border border-border bg-bg p-4 shadow-soft sm:flex-row sm:items-center sm:p-5">
      <Link
        to={annonce ? `/annonces/${annonce.id}` : '#'}
        className="block h-28 w-full shrink-0 overflow-hidden rounded-2xl bg-surface sm:h-24 sm:w-32"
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
        </div>
        <h2 className="mt-2 truncate font-sans text-lg font-bold tracking-normal">
          {annonce ? (
            <Link to={`/annonces/${annonce.id}`} className="text-ink no-underline hover:text-primary">
              {annonce.titre}
            </Link>
          ) : (
            'Annonce'
          )}
        </h2>
        <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-text-muted">
          <span className="inline-flex items-center gap-1.5 first-letter:uppercase">
            <CalendarRange size={15} aria-hidden="true" />
            {formaterPeriode(reservation.date_debut, reservation.date_fin)} · {reservation.nombre_jours} jour
            {reservation.nombre_jours > 1 ? 's' : ''}
          </span>
          {annonce?.ville && (
            <span className="inline-flex items-center gap-1.5">
              <MapPin size={15} aria-hidden="true" />
              {annonce.ville}
            </span>
          )}
        </p>
        {reservation.statut === 'en_attente' && reservation.date_limite_reponse && (
          <p className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-butter-ink">
            <Clock size={15} aria-hidden="true" />
            Réponse de {annonce?.proprietaire?.prenom ?? 'du propriétaire'} attendue avant le{' '}
            {formaterDateHeure(reservation.date_limite_reponse)}
          </p>
        )}
        {reservation.adresse_remise && <AdresseRemise adresse={reservation.adresse_remise} />}
        {resume && <p className="mt-2 text-sm font-semibold text-text-muted">{resume}</p>}
        {annulation.error && (
          <p role="alert" className="mt-2 text-sm font-semibold text-error">
            {extraireMessageErreur(annulation.error)}
          </p>
        )}
        {reservation.statut === 'expiree' && annonce && (
          <p className="mt-2 text-sm text-text-muted">
            Le propriétaire n’a pas répondu à temps. Ce n’est pas un refus :{' '}
            <Link to={`/annonces/${annonce.id}#reserver`} className="font-bold text-primary hover:underline">
              refaire une demande
            </Link>
          </p>
        )}
      </div>

      <div className="flex shrink-0 flex-col items-end gap-3 sm:pl-4">
        <p className="font-display text-2xl font-bold text-ink">{formaterMontant(reservation.prix_total)}</p>
        {annulable(reservation) && (
          <button
            type="button"
            onClick={onAnnuler}
            disabled={annulation.isPending}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-border px-4 text-sm font-bold text-text transition hover:border-error hover:text-error disabled:opacity-60"
          >
            <X size={15} aria-hidden="true" />
            {reservation.statut === 'en_attente' ? 'Annuler la demande' : 'Annuler la réservation'}
          </button>
        )}
      </div>
    </li>
  )
}

export function MesReservations() {
  const { data: reservations, isLoading, isError, error, refetch, isFetching } = useMesReservations()

  return (
    <Layout wide>
      <div className="mx-auto max-w-4xl">
        <h1 className="text-3xl font-bold sm:text-4xl">Mes réservations</h1>
        <p className="mt-2 mb-8 text-text-muted">Les objets que vous avez demandé à louer ou à emprunter.</p>

        {isLoading && <SqueletteListeReservations />}

        {isError && (
          <ErrorState
            titre="Impossible de charger vos réservations"
            erreur={error}
            onReessayer={() => refetch()}
            enCours={isFetching}
          />
        )}

        {reservations && reservations.length === 0 && (
          <EmptyState
            icone={<CalendarRange size={32} aria-hidden="true" />}
            titre="Aucune réservation pour l’instant"
            description="Trouvez l’objet qu’il vous faut près de chez vous."
            action={
              <Link to="/annonces" className={classesBouton()}>
                <Search size={18} aria-hidden="true" />
                J’emprunte
              </Link>
            }
          />
        )}

        {reservations && reservations.length > 0 && (
          <ul className="flex flex-col gap-4">
            {reservations.map((reservation) => (
              <LigneReservation key={reservation.id} reservation={reservation} />
            ))}
          </ul>
        )}
      </div>
    </Layout>
  )
}
