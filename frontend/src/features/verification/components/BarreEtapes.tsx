import { Check } from 'lucide-react'

interface BarreEtapesProps {
  etapes: string[]
  courante: number
}

/** Progression d'un formulaire en plusieurs etapes. */
export function BarreEtapes({ etapes, courante }: BarreEtapesProps) {
  return (
    <ol className="mb-8 flex items-center gap-2" aria-label="Étapes">
      {etapes.map((etape, index) => {
        const faite = index < courante
        const active = index === courante

        return (
          <li key={etape} className="flex flex-1 items-center gap-2" aria-current={active ? 'step' : undefined}>
            <span
              className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold transition ${
                faite ? 'bg-navy text-white' : active ? 'bg-cta text-white' : 'bg-surface text-text-muted'
              }`}
            >
              {faite ? <Check size={15} strokeWidth={3} aria-hidden="true" /> : index + 1}
            </span>
            <span className={`hidden text-sm font-semibold sm:inline ${active ? 'text-ink' : 'text-text-muted'}`}>
              {etape}
            </span>
            {index < etapes.length - 1 && <span aria-hidden="true" className="h-px flex-1 bg-border" />}
          </li>
        )
      })}
    </ol>
  )
}
