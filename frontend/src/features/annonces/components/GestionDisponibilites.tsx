import { CalendarPlus, CalendarRange, Trash2 } from 'lucide-react'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { FormError } from '../../../components/FormError'
import { aujourdhuiIso, formaterPeriode, nombreDeJours } from '../../../lib/dates'
import { extraireMessageErreur } from '../../../lib/erreurs'
import { useCalendrier, useGererDisponibilites } from '../hooks/useDisponibilites'
import { classeChampAnnonce } from '../lib/formulaireAnnonce'
import { Skeleton } from '../../../components/ui'

interface GestionDisponibilitesProps {
  idAnnonce: number
}

/** Plages de dates pendant lesquelles l'objet peut etre reserve. */
export function GestionDisponibilites({ idAnnonce }: GestionDisponibilitesProps) {
  const { data: calendrier, isLoading } = useCalendrier(idAnnonce)
  const disponibilites = calendrier?.disponibilites
  const { ajouter, supprimer } = useGererDisponibilites(idAnnonce)
  const [dateDebut, setDateDebut] = useState('')
  const [dateFin, setDateFin] = useState('')
  const aujourdhui = aujourdhuiIso()

  const onAjouter = (evenement: FormEvent<HTMLFormElement>) => {
    evenement.preventDefault()
    ajouter.mutate(
      { date_debut: dateDebut, date_fin: dateFin },
      {
        onSuccess: () => {
          setDateDebut('')
          setDateFin('')
        },
      },
    )
  }

  const onSupprimer = (id: number, periode: string) => {
    if (window.confirm(`Retirer la disponibilité ${periode} ?`)) {
      supprimer.mutate(id)
    }
  }

  const erreur = ajouter.error ?? supprimer.error

  return (
    <div>
      <p className="mb-5 text-sm text-text-muted">
        Indiquez les périodes pendant lesquelles votre objet peut être réservé. Les demandes ne pourront porter que sur
        ces dates.
      </p>

      <FormError message={erreur ? extraireMessageErreur(erreur) : null} />

      {isLoading && <Skeleton className="mb-4 h-16 rounded-2xl" />}

      {disponibilites && disponibilites.length === 0 && (
        <p className="mb-5 flex items-center gap-3 rounded-2xl border border-dashed border-border px-4 py-4 text-sm text-text-muted">
          <CalendarRange size={20} className="shrink-0" aria-hidden="true" />
          Aucune disponibilité : votre objet ne peut pas encore être réservé.
        </p>
      )}

      {disponibilites && disponibilites.length > 0 && (
        <ul className="mb-5 flex flex-col gap-2">
          {disponibilites.map((disponibilite) => {
            const periode = formaterPeriode(disponibilite.date_debut, disponibilite.date_fin)
            const jours = nombreDeJours(disponibilite.date_debut, disponibilite.date_fin)

            return (
              <li
                key={disponibilite.id}
                className="flex items-center gap-3 rounded-2xl border border-border bg-bg px-4 py-3"
              >
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary">
                  <CalendarRange size={18} aria-hidden="true" />
                </span>
                <span className="flex-1">
                  <span className="block font-semibold text-ink first-letter:uppercase">{periode}</span>
                  <span className="text-xs text-text-muted">
                    {jours} jour{jours > 1 ? 's' : ''}
                  </span>
                </span>
                <button
                  type="button"
                  disabled={supprimer.isPending}
                  onClick={() => onSupprimer(disponibilite.id, periode)}
                  aria-label={`Retirer la disponibilité ${periode}`}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full text-error transition hover:bg-error-bg disabled:opacity-60"
                >
                  <Trash2 size={17} aria-hidden="true" />
                </button>
              </li>
            )
          })}
        </ul>
      )}

      <form onSubmit={onAjouter} className="rounded-2xl bg-surface p-4">
        <p className="mb-3 text-sm font-bold text-ink">Ajouter une période</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-sm font-semibold text-text">
            Du
            <input
              type="date"
              required
              min={aujourdhui}
              value={dateDebut}
              onChange={(evenement) => {
                setDateDebut(evenement.target.value)
                if (dateFin && evenement.target.value > dateFin) setDateFin(evenement.target.value)
              }}
              className={classeChampAnnonce}
            />
          </label>
          <label className="flex flex-col gap-1 text-sm font-semibold text-text">
            Au (inclus)
            <input
              type="date"
              required
              min={dateDebut || aujourdhui}
              value={dateFin}
              onChange={(evenement) => setDateFin(evenement.target.value)}
              className={classeChampAnnonce}
            />
          </label>
        </div>
        <button
          type="submit"
          disabled={ajouter.isPending || !dateDebut || !dateFin}
          className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-navy px-5 text-sm font-bold text-white transition hover:bg-primary-hover disabled:opacity-50"
        >
          <CalendarPlus size={17} aria-hidden="true" />
          {ajouter.isPending ? 'Ajout…' : 'Ajouter la période'}
        </button>
      </form>
    </div>
  )
}
