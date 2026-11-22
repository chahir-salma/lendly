import { ChevronDown } from 'lucide-react'
import { useId, useState } from 'react'
import type { ReactNode } from 'react'
import { cx } from './classes'

interface ElementAccordeon {
  id: string
  titre: ReactNode
  contenu: ReactNode
}

interface AccordionProps {
  elements: ElementAccordeon[]
  /** Plusieurs elements ouverts a la fois (par defaut : un seul). */
  multiple?: boolean
  /** Elements ouverts au depart. */
  ouvertsParDefaut?: string[]
  className?: string
}

/** Liste depliable accessible (bouton aria-expanded + region). */
export function Accordion({ elements, multiple = false, ouvertsParDefaut = [], className }: AccordionProps) {
  const [ouverts, setOuverts] = useState<string[]>(ouvertsParDefaut)
  const prefixe = useId()

  const basculer = (id: string) =>
    setOuverts((actuels) => {
      if (actuels.includes(id)) return actuels.filter((element) => element !== id)

      return multiple ? [...actuels, id] : [id]
    })

  return (
    <div className={cx('divide-y divide-border overflow-hidden rounded-3xl border border-border bg-bg', className)}>
      {elements.map((element) => {
        const ouvert = ouverts.includes(element.id)
        const idBouton = `${prefixe}-${element.id}-bouton`
        const idRegion = `${prefixe}-${element.id}-region`

        return (
          <div key={element.id}>
            <h3 className="font-sans text-base font-bold tracking-normal">
              <button
                id={idBouton}
                type="button"
                aria-expanded={ouvert}
                aria-controls={idRegion}
                onClick={() => basculer(element.id)}
                className="flex min-h-14 w-full items-center justify-between gap-4 px-5 py-4 text-left text-ink transition hover:bg-bg-subtle sm:px-6"
              >
                <span>{element.titre}</span>
                <span
                  className={cx(
                    'inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface text-primary transition-transform duration-200',
                    ouvert && 'rotate-180 bg-primary-light',
                  )}
                >
                  <ChevronDown size={18} aria-hidden="true" />
                </span>
              </button>
            </h3>
            <div
              id={idRegion}
              role="region"
              aria-labelledby={idBouton}
              hidden={!ouvert}
              className="animate-fade-in px-5 pb-5 text-text sm:px-6"
            >
              {element.contenu}
            </div>
          </div>
        )
      })}
    </div>
  )
}
