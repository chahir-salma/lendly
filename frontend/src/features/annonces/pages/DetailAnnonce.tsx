import {
  ArrowLeft,
  BadgeCheck,
  CalendarCheck,
  CalendarClock,
  MapPin,
  Pencil,
  SearchX,
  ShieldCheck,
  Star,
  Tag,
} from 'lucide-react'
import { createElement, useEffect } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { Badge, ChargementLendly, EmptyState, ErrorState, classesBouton } from '../../../components/ui'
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
      <div className={`${CONTENEUR} py-16`}>
        <ChargementLendly libelle="Chargement de l’annonce…" />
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
    <div className={`${CONTENEUR} animate-apparition pt-8 pb-32 lg:pb-20`}>
      <nav aria-label="Fil d’Ariane" className="mb-6">
        <ol className="flex flex-wrap items-center gap-1 text-sm font-semibold text-text-muted">
          <li>
            <Link
              to="/annonces"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full pr-2 text-text-muted no-underline hover:text-primary"
            >
              <ArrowLeft size={16} aria-hidden="true" />
              Annonces
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link
              to={`/annonces?id_categorie=${annonce.categorie.id}`}
              className="inline-flex min-h-11 items-center gap-1.5 px-2 text-text-muted no-underline hover:text-primary"
            >
              {createElement(iconeCategorie(annonce.categorie), { size: 15, 'aria-hidden': true })}
              {annonce.categorie.nom}
            </Link>
          </li>
        </ol>
      </nav>

      <header className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-3xl leading-tight font-bold text-balance sm:text-5xl">{annonce.titre}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-base">
            <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
              <MapPin size={18} className="text-cta" aria-hidden="true" />
              {annonce.ville ?? 'Ville non précisée'}
            </span>
            {annonce.proprietaire &&
            (annonce.proprietaire.nombre_avis ?? 0) > 0 &&
            annonce.proprietaire.note_moyenne != null ? (
              <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
                <Star size={17} className="fill-accent text-accent" aria-hidden="true" />
                {annonce.proprietaire.note_moyenne.toLocaleString('fr-FR')}
                <span className="font-medium text-text-muted">· {annonce.proprietaire.nombre_avis} avis</span>
              </span>
            ) : (
              <Badge ton="accent" taille="md">
                Nouveau
              </Badge>
            )}
            {annonce.proprietaire?.verifie && (
              <Badge ton="primary" taille="md" icone={<BadgeCheck size={15} aria-hidden="true" />}>
                Propriétaire vérifié
              </Badge>
            )}
          </div>
        </div>
        <p className="hidden shrink-0 lg:block">
          <span className="font-display text-4xl font-bold text-ink">{formaterMontant(annonce.prix_par_jour)}</span>
          <span className="text-text-muted"> / jour</span>
        </p>
      </header>

      {/* Galerie en grand, sur toute la largeur. */}
      <GaleriePhotos photos={annonce.photos} titre={annonce.titre} />

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px] xl:gap-16">
        <div className="flex min-w-0 flex-col gap-12">
          {/* Reperes rapides */}
          <ul className="grid gap-3 sm:grid-cols-3">
            {[
              {
                icone: Tag,
                libelle: 'Prix',
                valeur: `${formaterMontant(annonce.prix_par_jour)} / jour`,
              },
              {
                icone: iconeCategorie(annonce.categorie),
                libelle: 'Catégorie',
                valeur: annonce.categorie.nom,
              },
              {
                icone: reglages ? CalendarClock : ShieldCheck,
                libelle: reglages ? 'Réponse' : 'Membres',
                valeur: reglages ? `Sous ${reglages.delai_reponse_heures} h` : 'Identité vérifiée',
              },
            ].map(({ icone, libelle, valeur }) => (
              <li
                key={libelle}
                className="flex items-center gap-3 rounded-2xl border border-border bg-bg p-4 shadow-soft"
              >
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary">
                  {createElement(icone, { size: 20, 'aria-hidden': true })}
                </span>
                <span className="min-w-0">
                  <span className="block text-xs font-bold tracking-wide text-text-muted uppercase">{libelle}</span>
                  <span className="block truncate font-semibold text-ink">{valeur}</span>
                </span>
              </li>
            ))}
          </ul>

          <section aria-labelledby="description-titre">
            <h2 id="description-titre" className="mb-4 text-2xl font-bold sm:text-3xl">
              À propos de cet objet
            </h2>
            <p className="max-w-3xl text-lg leading-relaxed whitespace-pre-line text-text">{annonce.description}</p>
          </section>

          {annonce.proprietaire && (
            <section aria-labelledby="proprietaire-titre">
              <h2 id="proprietaire-titre" className="mb-4 text-2xl font-bold sm:text-3xl">
                Votre propriétaire
              </h2>
              <BlocProprietaire
                proprietaire={annonce.proprietaire}
                lienContact={estProprietaire ? undefined : lienContacter(annonce.id, utilisateur)}
              />
            </section>
          )}

          <SectionLocalisation ville={annonce.ville} latitude={annonce.latitude} longitude={annonce.longitude} />
        </div>

        <aside
          id="reserver"
          className="relative h-fit scroll-mt-24 overflow-hidden rounded-3xl border border-border bg-bg p-6 shadow-float sm:p-7 lg:sticky lg:top-24"
        >
          {/* Fin liseré corail : la carte d'action de la page. */}
          <span
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-accent via-accent/60 to-transparent"
          />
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
