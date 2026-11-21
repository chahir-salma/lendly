import { FileText, ImagePlus, RefreshCw, X } from 'lucide-react'
import { useEffect, useId, useMemo, useState } from 'react'
import type { DragEvent } from 'react'

const TAILLE_MAX = 5 * 1024 * 1024

interface ZoneDepotProps {
  libelle: string
  consigne: string
  fichier: File | null
  onChange: (fichier: File | null) => void
  /** Accepte aussi le PDF (justificatif d'activite). */
  pdfAccepte?: boolean
  erreurServeur?: string
}

/** Zone de depot (glisser-deposer ou clic) avec apercu et controles. */
export function ZoneDepot({ libelle, consigne, fichier, onChange, pdfAccepte = false, erreurServeur }: ZoneDepotProps) {
  const id = useId()
  const [survol, setSurvol] = useState(false)
  const [erreur, setErreur] = useState<string | null>(null)
  const types = pdfAccepte
    ? ['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
    : ['image/jpeg', 'image/png', 'image/webp']

  // Apercu local de l'image choisie (jamais envoye ailleurs), libere ensuite.
  const apercu = useMemo(
    () => (fichier && fichier.type.startsWith('image/') ? URL.createObjectURL(fichier) : null),
    [fichier],
  )
  useEffect(
    () => () => {
      if (apercu) URL.revokeObjectURL(apercu)
    },
    [apercu],
  )

  const choisir = (candidat: File | undefined) => {
    if (!candidat) return
    if (!types.includes(candidat.type)) {
      setErreur(pdfAccepte ? 'Format accepté : JPG, PNG, WEBP ou PDF.' : 'Format accepté : JPG, PNG ou WEBP.')
      return
    }
    if (candidat.size > TAILLE_MAX) {
      setErreur('Le fichier ne doit pas dépasser 5 Mo.')
      return
    }
    setErreur(null)
    onChange(candidat)
  }

  const onDeposer = (evenement: DragEvent<HTMLLabelElement>) => {
    evenement.preventDefault()
    setSurvol(false)
    choisir(evenement.dataTransfer.files[0])
  }

  const message = erreur ?? erreurServeur

  return (
    <div>
      <p className="mb-2 text-sm font-bold text-ink">{libelle}</p>
      {fichier ? (
        <div className="flex items-center gap-4 rounded-2xl border border-border bg-bg p-3">
          {apercu ? (
            <img src={apercu} alt={`Aperçu : ${libelle}`} className="h-20 w-28 shrink-0 rounded-xl object-cover" />
          ) : (
            <span className="inline-flex h-20 w-28 shrink-0 items-center justify-center rounded-xl bg-surface text-primary">
              <FileText size={28} aria-hidden="true" />
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-ink">{fichier.name}</p>
            <p className="text-xs text-text-muted">
              {fichier.size < 1024 * 1024
                ? `${Math.max(1, Math.round(fichier.size / 1024))} Ko`
                : `${(fichier.size / 1024 / 1024).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} Mo`}
            </p>
          </div>
          <label
            htmlFor={id}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-primary transition hover:bg-primary-light"
            title="Remplacer"
          >
            <RefreshCw size={17} aria-hidden="true" />
            <span className="sr-only">Remplacer {libelle}</span>
          </label>
          <button
            type="button"
            onClick={() => onChange(null)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-error transition hover:bg-error-bg"
          >
            <X size={18} aria-hidden="true" />
            <span className="sr-only">Retirer {libelle}</span>
          </button>
        </div>
      ) : (
        <label
          htmlFor={id}
          onDragOver={(evenement) => {
            evenement.preventDefault()
            setSurvol(true)
          }}
          onDragLeave={() => setSurvol(false)}
          onDrop={onDeposer}
          className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-6 py-8 text-center transition ${
            survol
              ? 'border-primary bg-primary-light'
              : 'border-border bg-surface/60 hover:border-primary hover:bg-primary-light'
          }`}
        >
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-bg text-primary shadow-soft">
            <ImagePlus size={22} aria-hidden="true" />
          </span>
          <span className="text-sm font-bold text-ink">Glissez votre fichier ici ou cliquez pour choisir</span>
          <span className="text-xs text-text-muted">{consigne}</span>
        </label>
      )}
      <input
        id={id}
        type="file"
        accept={types.join(',')}
        className="sr-only"
        onChange={(evenement) => {
          choisir(evenement.target.files?.[0])
          evenement.target.value = ''
        }}
      />
      {message && (
        <p role="alert" className="mt-2 text-xs font-semibold text-error">
          {message}
        </p>
      )}
    </div>
  )
}
