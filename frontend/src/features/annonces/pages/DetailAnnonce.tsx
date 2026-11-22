import { ArrowLeft, CalendarCheck, CalendarClock, MapPin, Pencil, SearchX, ShieldCheck } from 'lucide-react'
import { createElement, useEffect } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { EmptyState, ErrorState, SqueletteDetailAnnonce, classesBouton } from '../../../components/ui'
import { useAuth } from '../../../hooks/useAuth'
import { estIntrouvable } from '../../../lib/erreurs'
import { useReglages } from '../../../hooks/useReglages'
import { iconeCategorie } from '../../../lib/categories'
import { CONTENEUR } from '../../../lib/miseEnPage'
import { formaterMontant } from '../../../lib/prix'
import { lienContacter, lienReserver } from '../../../lib/reservation'
import type { Annonce } from '../../../types/annonce'
import { BlocProprietaire } from '../components/BlocProprietaire'
import { CarteAnnonce } from '../components/CarteAnnonce'
import { CarteReservation } from '../components/CarteReservation'
import { GaleriePhotos } from '../components/GaleriePhotos'
import { SectionLocalisation } from '../components/SectionLocalisation'
import { useAnnonce } from '../hooks/useAnnonce'
import { useSuggestions } from '../hooks/useSuggestions'

function allerAuCalendrier() {
  document.getElementById('reserver')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

/** Barre fixe en bas d'ecran sur mobile : prix + acces au calendrier. */
function BarreReservationMobile({ annonce, estProprietaire }: { annonce: Annonce; estProprietaire: boolean }) {
  const { utilisateur } = useAuth()

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-bg/95 px-4 py-3 shadow-[0_-8px_24px_-12px_rgba(0,0,0,0.25)] backdrop-blur lg:hidden">
      <div className="flex items-center justify-between gap-4">
        <p className="text-text-muted">
          <span className="font-display text-xl font-bold text-ink">{formaterMontant(annonce.prix_par_jour)}</span>
          <span className="text-sm"> / jour</span>
        </p>
        {estProprietaire ? (
          <Link
            to={`/annonces/${annonce.id}/modifier`}
            className="inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-primary px-5 font-bold text-primary no-underline"
          >
            <Pencil size={17} aria-hidden="true" />
            Modifier
          </Link>
        ) : utilisateur ? (
          <button
            type="button"
            onClick={allerAuCalendrier}
            className="inline-flex min-h-12 items-center gap-2 rounded-full bg-cta px-6 font-bold text-white transition hover:bg-cta-hover"
          >
            <CalendarCheck size={18} aria-hidden="true" />
            Réserver
          </button>
        ) : (
          <Link
            to={lienReserver(annonce.id, utilisateur)}
            className="inline-flex min-h-12 items-center gap-2 rounded-full bg-cta px-6 font-bold text-white no-underline transition hover:bg-cta-hover"
          >
            <CalendarCheck size={18} aria-hidden="true" />
            Réserver
          </Link>
        )}
      </div>
    </div>
  )
}

function Suggestions({ idAnnonce, prenomProprietaire }: { idAnnonce: number; prenomProprietaire?: string }) {
  const { data } = useSuggestions(idAnnonce)

  if (!data || (data.proprietaire.length === 0 && data.similaires.length === 0)) {
    return null
  }

  const sections = [
    { titre: `Autres annonces de ${prenomProprietaire ?? 'ce propriétaire'}`, annonces: data.proprietaire },
    { titre: 'Annonces similaires', annonces: data.similaires },
  ].filter((section) => section.annonces.length > 0)

  return (
    <div className="mt-20 flex flex-col gap-14 border-t border-border pt-14">
      {sections.map((section) => (
        <section key={section.titre}>
          <h2 className="mb-6 text-2xl font-bold sm:text-3xl">{section.titre}</h2>
          <ul className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {section.annonces.map((annonce) => (
              <li key={annonce.id}>
                <CarteAnnonce annonce={annonce} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

export function DetailAnnonce() {
  const { id } = useParams<{ id: string }>()
  const location = useLocation()
  const { utilisateur } = useAuth()
  const { data: reglages } = useReglages()
  const { data: annonce, isLoading, isError, error, refetch, isFetching } = useAnnonce(Number(id))

  // Arrivee depuis le bouton "Reserver" d'une carte : on amene au calendrier
  // une fois l'annonce chargee.
  useEffect(() => {
    if (annonce && location.hash === '#reserver') {
      window.setTimeout(allerAuCalendrier, 150)
    }
  }, [annonce, location.hash])

  if (isLoading) {
    return (
      <div className={`${CONTENEUR} py-10`}>
        <SqueletteDetailAnnonce />
      </div>
    )
  }

  if (isError && !estIntrouvable(error)) {
    return (
      <div className={`${CONTENEUR} py-16`}>
        <ErrorState
          titre="Impossible de charger cette annonce"
          erreur={error}
          onReessayer={() => refetch()}
          enCours={isFetching}
        />
      </div>
    )
  }

  if (isError || !annonce) {
    return (
      <div className={`${CONTENEUR} py-16`}>
        <EmptyState
          icone={<SearchX size={32} aria-hidden="true" />}
          titre="Annonce introuvable"
          description="Elle a peut-être été retirée par son propriétaire."
          action={
            <Link to="/annonces" className={classesBouton({ variante: 'navy' })}>
              Voir les annonces
            </Link>
          }
        />
      </div>
    )
  }

  const estProprietaire = Boolean(utilisateur && annonce.proprietaire?.id === utilisateur.id)

  return (
    <div className={`${CONTENEUR} pt-8 pb-32 lg:pb-20`}>
      <Link
        to="/annonces"
        className="mb-6 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-text-muted no-underline hover:text-primary"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        Retour aux annonces
      </Link>

      <div className="mb-6">
        <Link
          to={`/annonces?id_categorie=${annonce.categorie.id}`}
          className="mb-3 inline-flex items-center gap-2 rounded-full bg-primary-light px-3 py-1 text-sm font-bold text-primary no-underline"
        >
          {createElement(iconeCategorie(annonce.categorie), { size: 15, 'aria-hidden': true })}
          {annonce.categorie.nom}
        </Link>
        <h1 className="text-3xl leading-tight font-bold sm:text-5xl">{annonce.titre}</h1>
        <p className="mt-3 inline-flex items-center gap-2 text-base font-semibold text-ink">
          <MapPin size={18} className="text-cta" aria-hidden="true" />
          {annonce.ville ?? 'Ville non précisée'}
        </p>
      </div>

      <div className="grid gap-10 lg:grid-cols-[1fr_380px] xl:gap-14">
        <div className="flex min-w-0 flex-col gap-10">
          <GaleriePhotos photos={annonce.photos} titre={annonce.titre} />

          {annonce.proprietaire && (
            <BlocProprietaire
              proprietaire={annonce.proprietaire}
              lienContact={estProprietaire ? undefined : lienContacter(annonce.id, utilisateur)}
            />
          )}

          <section aria-labelledby="description-titre">
            <h2 id="description-titre" className="mb-3 text-2xl font-bold">
              Description
            </h2>
            <p className="max-w-3xl text-lg leading-relaxed whitespace-pre-line text-text">{annonce.description}</p>
          </section>

          <SectionLocalisation ville={annonce.ville} latitude={annonce.latitude} longitude={annonce.longitude} />
        </div>

        <aside
          id="reserver"
          className="h-fit scroll-mt-24 rounded-3xl border border-border bg-bg p-7 shadow-soft-lg lg:sticky lg:top-24"
        >
          <CarteReservation annonce={annonce} />

          <ul className="mt-6 space-y-3 border-t border-border pt-6 text-sm text-text">
            <li className="flex items-start gap-3">
              <ShieldCheck size={18} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
              Membres à l’identité vérifiée
            </li>
            {reglages && (
              <li className="flex items-start gap-3">
                <CalendarClock size={18} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
                Réponse du propriétaire sous {reglages.delai_reponse_heures} h
              </li>
            )}
          </ul>
        </aside>
      </div>

      <Suggestions idAnnonce={annonce.id} prenomProprietaire={annonce.proprietaire?.prenom} />

      <BarreReservationMobile annonce={annonce} estProprietaire={estProprietaire} />
    </div>
  )
}
