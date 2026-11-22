import { CalendarCheck, CalendarClock, CalendarX, CheckCircle2, Pencil, ShieldCheck, X } from 'lucide-react'
import { useState } from 'react'
import { DayPicker } from 'react-day-picker'
import type { DateRange } from 'react-day-picker'
import { fr } from 'react-day-picker/locale'
import 'react-day-picker/style.css'
import { Link } from 'react-router-dom'
import { FormError } from '../../../components/FormError'
import { useAuth } from '../../../hooks/useAuth'
import { useReglages } from '../../../hooks/useReglages'
import { aujourdhuiIso, depuisIso, formaterPeriode, nombreDeJours, versIso } from '../../../lib/dates'
import { extraireMessageErreur } from '../../../lib/erreurs'
import { lienReserver } from '../../../lib/reservation'
import { formaterMontant } from '../../../lib/prix'
import type { Annonce } from '../../../types/annonce'
import { useDemanderReservation } from '../../reservations/hooks/useReservations'
import { useCalendrier } from '../hooks/useDisponibilites'
import { Skeleton } from '../../../components/ui'

interface CarteReservationProps {
  annonce: Annonce
}

/** Calendrier et demande de reservation, sur la page de detail d'une annonce. */
export function CarteReservation({ annonce }: CarteReservationProps) {
  const { utilisateur } = useAuth()
  const { data: reglages } = useReglages()
  // Delai lu dans les reglages du serveur (jamais code en dur).
  const delaiReponse = reglages ? `${reglages.delai_reponse_heures} h` : null
  const { data: calendrier, isLoading } = useCalendrier(annonce.id)
  const demande = useDemanderReservation(annonce.id)
  const [periode, setPeriode] = useState<DateRange | undefined>()

  const prixParJour = Number(annonce.prix_par_jour)
  const estProprietaire = Boolean(utilisateur && annonce.proprietaire?.id === utilisateur.id)

  const plages = (calendrier?.disponibilites ?? []).map((plage) => ({
    from: depuisIso(plage.date_debut),
    to: depuisIso(plage.date_fin),
  }))
  const reservees = (calendrier?.reservees ?? []).map((periodePrise) => ({
    from: depuisIso(periodePrise.date_debut),
    to: depuisIso(periodePrise.date_fin),
  }))
  const aujourdhui = depuisIso(aujourdhuiIso())
  const horsPlage = (jour: Date) => !plages.some((plage) => jour >= plage.from && jour <= plage.to)

  const sansDates = Boolean(calendrier && plages.length === 0)
  const debutIso = periode?.from ? versIso(periode.from) : null
  const finIso = periode?.from ? versIso(periode.to ?? periode.from) : null
  const jours = debutIso && finIso ? nombreDeJours(debutIso, finIso) : 0

  const onDemander = () => {
    if (debutIso && finIso) {
      demande.mutate({ date_debut: debutIso, date_fin: finIso })
    }
  }

  // ---------- Demande envoyee ----------
  if (demande.isSuccess) {
    return (
      <div className="text-center">
        <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-mint text-mint-ink">
          <CheckCircle2 size={28} aria-hidden="true" />
        </span>
        <h2 className="mt-4 text-2xl font-bold">Demande envoyée !</h2>
        <p className="mt-2 text-sm text-text-muted">
          {annonce.proprietaire?.prenom ?? 'Le propriétaire'}{' '}
          {delaiReponse ? `a ${delaiReponse} pour accepter ou refuser` : 'va accepter ou refuser'} votre demande{' '}
          {debutIso && finIso ? formaterPeriode(debutIso, finIso) : ''}. Vous serez prévenu de sa réponse.
        </p>
        <Link
          to="/mes-reservations"
          className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-navy px-6 font-bold text-white no-underline transition hover:bg-primary-hover"
        >
          Voir mes réservations
        </Link>
      </div>
    )
  }

  return (
    <div>
      <p className="text-ink">
        <span className="font-display text-3xl font-bold">{formaterMontant(prixParJour)}</span>
        <span className="text-text-muted"> / jour</span>
      </p>
      <p className="mt-1 text-sm text-text-muted">Prix par jour de location, fixé par le propriétaire</p>

      {/* ---------- Calendrier ---------- */}
      <div className="mt-5 border-t border-border pt-5">
        <p className="mb-2 flex items-center gap-2 text-sm font-bold text-ink">
          <CalendarCheck size={17} aria-hidden="true" />
          Choisissez vos dates
        </p>

        {isLoading && <Skeleton className="h-72 rounded-2xl" />}

        {calendrier && plages.length === 0 && (
          <p className="flex items-start gap-3 rounded-2xl bg-surface px-4 py-4 text-sm font-semibold text-ink">
            <CalendarX size={18} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
            Le propriétaire n’a pas encore ouvert de dates.
          </p>
        )}

        {calendrier && plages.length > 0 && (
          <div className="calendrier-lendly flex justify-center">
            <DayPicker
              mode="range"
              locale={fr}
              selected={periode}
              onSelect={setPeriode}
              excludeDisabled
              defaultMonth={plages[0].from < aujourdhui ? aujourdhui : plages[0].from}
              startMonth={aujourdhui}
              endMonth={plages[plages.length - 1].to}
              disabled={[{ before: aujourdhui }, horsPlage, ...reservees]}
            />
          </div>
        )}
      </div>

      {/* ---------- Recapitulatif ---------- */}
      {debutIso && finIso && (
        <div className="mt-3 rounded-2xl bg-surface p-4 text-sm">
          <div className="flex items-start justify-between gap-3">
            <p className="font-semibold text-ink first-letter:uppercase">{formaterPeriode(debutIso, finIso)}</p>
            <button
              type="button"
              onClick={() => setPeriode(undefined)}
              aria-label="Effacer les dates"
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-text-muted hover:bg-bg hover:text-ink"
            >
              <X size={15} aria-hidden="true" />
            </button>
          </div>
          <p className="mt-2 flex justify-between text-text">
            <span>
              {formaterMontant(prixParJour)} × {jours} jour{jours > 1 ? 's' : ''}
            </span>
            <span className="font-bold text-ink">{formaterMontant(prixParJour * jours)}</span>
          </p>
        </div>
      )}

      <FormError message={demande.error ? extraireMessageErreur(demande.error) : null} />

      {/* ---------- Action ---------- */}
      <div className="mt-4">
        {!utilisateur && (
          <Link
            to={lienReserver(annonce.id, utilisateur)}
            className="inline-flex min-h-13 w-full items-center justify-center rounded-full bg-cta px-6 text-lg font-bold text-white no-underline transition hover:bg-cta-hover"
          >
            Se connecter pour réserver
          </Link>
        )}

        {utilisateur && estProprietaire && (
          <Link
            to={`/annonces/${annonce.id}/modifier`}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border-2 border-primary px-6 font-bold text-primary no-underline transition hover:bg-navy hover:text-white"
          >
            <Pencil size={17} aria-hidden="true" />
            C’est votre annonce : la modifier
          </Link>
        )}

        {utilisateur && !estProprietaire && utilisateur.statut_kyc !== 'verifie' && (
          <div className="rounded-2xl bg-primary-light p-4 text-sm text-primary">
            <p className="flex items-start gap-3">
              <ShieldCheck size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
              {utilisateur.statut_kyc === 'en_attente'
                ? 'Votre dossier est en cours de vérification. Vous pourrez réserver dès sa validation.'
                : utilisateur.statut_kyc === 'a_completer'
                  ? 'Votre dossier de vérification est à compléter avant de pouvoir réserver.'
                  : 'Pour réserver, faites d’abord vérifier votre identité : cela prend quelques minutes.'}
            </p>
            <Link
              to={lienReserver(annonce.id, utilisateur)}
              className="mt-3 inline-flex min-h-11 w-full items-center justify-center rounded-full bg-navy px-5 font-bold text-white no-underline transition hover:bg-primary-hover"
            >
              {utilisateur.statut_kyc === 'en_attente' ? 'Suivre mon dossier' : 'Vérifier mon identité'}
            </Link>
          </div>
        )}

        {utilisateur && !estProprietaire && utilisateur.statut_kyc === 'verifie' && (
          <button
            type="button"
            onClick={onDemander}
            disabled={!debutIso || demande.isPending || sansDates}
            className="inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-full border-2 border-transparent bg-cta px-6 text-lg font-bold text-white transition hover:bg-cta-hover disabled:cursor-not-allowed disabled:border-border disabled:bg-surface disabled:text-ink"
          >
            <CalendarClock size={20} aria-hidden="true" />
            {demande.isPending ? 'Envoi…' : sansDates ? 'Aucune date disponible' : 'Demander à réserver'}
          </button>
        )}

        {utilisateur && !estProprietaire && utilisateur.statut_kyc === 'verifie' && (
          <p className="mt-3 text-center text-xs text-text-muted">
            {sansDates
              ? 'Revenez bientôt : le propriétaire ajoutera ses disponibilités.'
              : `${debutIso ? 'Aucun paiement maintenant.' : 'Sélectionnez une date de début puis une date de fin.'}${delaiReponse ? ` Le propriétaire a ${delaiReponse} pour répondre.` : ''}`}
          </p>
        )}
      </div>
    </div>
  )
}
