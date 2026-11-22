import { Mail, Search, SearchX, X } from 'lucide-react'
import { createElement, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { EnTetePage } from '../../../components/EnTetePage'
import { Accordion, EmptyState, classesBouton } from '../../../components/ui'
import { CONTENEUR } from '../../../lib/miseEnPage'
import { normaliser, themesFaq } from '../faq'

/** FAQ : questions par theme, en accordeons, avec recherche. */
export function Faq() {
  const [recherche, setRecherche] = useState('')
  const terme = normaliser(recherche.trim())

  const themesFiltres = useMemo(
    () =>
      themesFaq
        .map((theme) => ({
          ...theme,
          questions: theme.questions.filter(
            (item) => !terme || normaliser(`${item.question} ${item.reponse}`).includes(terme),
          ),
        }))
        .filter((theme) => theme.questions.length > 0),
    [terme],
  )
  const nombreResultats = themesFiltres.reduce((total, theme) => total + theme.questions.length, 0)

  return (
    <div className="pb-20">
      <EnTetePage
        surtitre="Aide"
        titre={
          <>
            Questions <span className="text-accent">fréquentes</span>
          </>
        }
        description="Tout ce qu’il faut savoir pour réserver, prêter et échanger en confiance."
      >
        <div className="mt-8 max-w-2xl">
          <label htmlFor="recherche-faq" className="sr-only">
            Rechercher dans la FAQ
          </label>
          <div className="flex min-h-16 items-center gap-3 rounded-full bg-bg px-5 shadow-float focus-within:ring-4 focus-within:ring-white/30">
            <Search size={20} className="shrink-0 text-cta" aria-hidden="true" />
            <input
              id="recherche-faq"
              type="search"
              value={recherche}
              onChange={(evenement) => setRecherche(evenement.target.value)}
              placeholder="Annulation, commission, vérification…"
              className="w-full border-none bg-transparent text-base font-semibold text-ink placeholder:font-medium placeholder:text-text-muted focus:outline-none"
            />
            {recherche && (
              <button
                type="button"
                onClick={() => setRecherche('')}
                aria-label="Effacer la recherche"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-text-muted transition hover:bg-surface hover:text-ink"
              >
                <X size={18} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </EnTetePage>

      <div
        className={`${CONTENEUR} grid grid-cols-[minmax(0,1fr)] gap-10 pt-10 lg:grid-cols-[240px_minmax(0,1fr)] lg:pt-14`}
      >
        {/* Sommaire des themes */}
        <nav aria-label="Thèmes de la FAQ" className="lg:sticky lg:top-24 lg:self-start">
          <ul className="-mx-4 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 lg:mx-0 lg:flex-col lg:px-0 [&::-webkit-scrollbar]:hidden">
            {themesFaq.map((theme) => (
              <li key={theme.id} className="shrink-0">
                <a
                  href={`#theme-${theme.id}`}
                  className="flex min-h-11 items-center gap-3 rounded-full border border-border bg-bg px-4 text-sm font-semibold text-text no-underline transition hover:border-primary hover:text-primary lg:rounded-2xl lg:border-transparent lg:hover:bg-primary-light"
                >
                  {createElement(theme.icone, { size: 18, 'aria-hidden': true, className: 'text-primary' })}
                  {theme.titre}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <p className="sr-only" aria-live="polite">
            {terme ? `${nombreResultats} question(s) trouvée(s)` : ''}
          </p>

          {themesFiltres.length === 0 ? (
            <EmptyState
              icone={<SearchX size={32} aria-hidden="true" />}
              titre="Aucune question ne correspond"
              description="Essayez un autre mot, ou posez directement votre question à notre équipe."
              action={
                <Link to="/contact" className={classesBouton({ variante: 'navy' })}>
                  Nous contacter
                </Link>
              }
            />
          ) : (
            <div className="flex flex-col gap-12">
              {themesFiltres.map((theme) => (
                <section key={theme.id} id={`theme-${theme.id}`} aria-labelledby={`titre-${theme.id}`}>
                  <h2 id={`titre-${theme.id}`} className="mb-5 flex items-center gap-3 text-2xl font-bold sm:text-3xl">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-primary-light text-primary">
                      {createElement(theme.icone, { size: 22, 'aria-hidden': true })}
                    </span>
                    {theme.titre}
                  </h2>
                  <Accordion
                    // Une recherche deplie les reponses trouvees.
                    key={terme}
                    multiple
                    ouvertsParDefaut={terme ? theme.questions.map((item) => item.id) : []}
                    elements={theme.questions.map((item) => ({
                      id: item.id,
                      titre: item.question,
                      contenu: <p className="max-w-3xl leading-relaxed text-text-muted">{item.reponse}</p>,
                    }))}
                  />
                </section>
              ))}
            </div>
          )}

          <div className="mt-16 flex flex-col items-start justify-between gap-6 rounded-3xl bg-surface p-8 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-2xl font-bold">Vous n’avez pas trouvé votre réponse ?</h2>
              <p className="mt-1 text-text-muted">Notre équipe vous répond par e-mail ou sur WhatsApp.</p>
            </div>
            <Link to="/contact" className={`${classesBouton({ variante: 'navy' })} shrink-0`}>
              <Mail size={18} aria-hidden="true" />
              Nous contacter
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
