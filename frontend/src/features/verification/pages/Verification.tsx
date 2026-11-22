import { AlertCircle, ArrowLeft, ArrowRight, BadgeCheck, CheckCircle2, Clock, FileCheck2, Send } from 'lucide-react'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { FormError } from '../../../components/FormError'
import { MiseEnPageAuth } from '../../../components/MiseEnPageAuth'
import { Chargement, ErrorState, Skeleton, SqueletteFormulaire } from '../../../components/ui'
import { extraireMessageErreur } from '../../../lib/erreurs'
import { redirectionSure } from '../../../lib/reservation'
import type { EtatVerification, PieceKyc } from '../../../types/verification'
import { isAxiosError } from 'axios'
import { BarreEtapes } from '../components/BarreEtapes'
import { ZoneDepot } from '../components/ZoneDepot'
import { useDeposerDossier, useVerification } from '../hooks/useVerification'

const libellesPieces: Record<PieceKyc, string> = {
  cin_recto: 'CIN, recto',
  cin_verso: 'CIN, verso',
  selfie: 'Selfie',
  justificatif_activite: 'Justificatif d’activité (ICE ou registre de commerce)',
}

interface Etape {
  titre: string
  description: string
  pieces: PieceKyc[]
}

/** Regroupe les pieces attendues en etapes (identite, selfie, justificatif). */
function construireEtapes(pieces: PieceKyc[]): Etape[] {
  const etapes: Etape[] = []
  const identite = pieces.filter((piece) => piece === 'cin_recto' || piece === 'cin_verso')

  if (identite.length > 0) {
    etapes.push({
      titre: 'Pièce d’identité',
      description: 'Photographiez votre CIN à plat, en entier, sans reflet. Les informations doivent être lisibles.',
      pieces: identite,
    })
  }
  if (pieces.includes('selfie')) {
    etapes.push({
      titre: 'Selfie',
      description: 'Une photo de votre visage, de face, bien éclairée, sans lunettes de soleil ni casquette.',
      pieces: ['selfie'],
    })
  }
  if (pieces.includes('justificatif_activite')) {
    etapes.push({
      titre: 'Justificatif',
      description: 'Attestation ICE ou extrait du registre de commerce de votre activité (image ou PDF).',
      pieces: ['justificatif_activite'],
    })
  }

  return etapes
}

const formatDate = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

function LienRetour({ retour }: { retour: string | null }) {
  return retour ? (
    <Link
      to={retour}
      className="mt-8 inline-flex min-h-12 items-center gap-2 rounded-full bg-cta px-6 font-bold text-white no-underline transition hover:bg-cta-hover"
    >
      Revenir à l’annonce
      <ArrowRight size={18} aria-hidden="true" />
    </Link>
  ) : (
    <Link
      to="/annonces"
      className="mt-8 inline-flex min-h-12 items-center gap-2 rounded-full bg-navy px-6 font-bold text-white no-underline transition hover:bg-primary-hover"
    >
      Parcourir les annonces
      <ArrowRight size={18} aria-hidden="true" />
    </Link>
  )
}

/** Dossier envoye : suivi de la verification. */
function SuiviDossier({ etat, retour }: { etat: EtatVerification; retour: string | null }) {
  const envoye = etat.dernier_dossier?.date_soumission

  return (
    <div>
      <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-butter text-butter-ink">
        <Clock size={26} aria-hidden="true" />
      </span>
      <h1 className="mt-5 text-3xl font-bold sm:text-4xl">Votre dossier est en cours de vérification</h1>
      <p className="mt-3 text-text-muted">
        Notre équipe contrôle vos pièces. Vous pourrez prêter et emprunter dès la validation de votre identité.
      </p>
      <ol className="mt-8 space-y-0">
        {[
          { titre: 'Dossier envoyé', detail: envoye ? formatDate.format(new Date(envoye)) : null, etat: 'fait' },
          { titre: 'Vérification par notre équipe', detail: 'En cours', etat: 'courant' },
          { titre: 'Identité vérifiée', detail: 'Vous pourrez réserver et publier', etat: 'a_venir' },
        ].map((etape, index, liste) => (
          <li key={etape.titre} className="relative flex gap-4 pb-7 last:pb-0">
            {index < liste.length - 1 && (
              <span aria-hidden="true" className="absolute top-9 bottom-0 left-4 w-px -translate-x-1/2 bg-border" />
            )}
            <span
              className={`relative inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                etape.etat === 'fait'
                  ? 'bg-navy text-white'
                  : etape.etat === 'courant'
                    ? 'bg-butter text-butter-ink'
                    : 'bg-surface text-text-muted'
              }`}
            >
              {etape.etat === 'fait' ? <CheckCircle2 size={16} aria-hidden="true" /> : index + 1}
            </span>
            <div>
              <p className="font-bold text-ink">{etape.titre}</p>
              {etape.detail && <p className="text-sm text-text-muted">{etape.detail}</p>}
            </div>
          </li>
        ))}
      </ol>
      <LienRetour retour={retour} />
    </div>
  )
}

/** Formulaire en etapes de depot du dossier. */
function FormulaireDossier({ etat }: { etat: EtatVerification }) {
  const etapes = construireEtapes(etat.pieces_a_deposer)
  const intitules = [...etapes.map((etape) => etape.titre), 'Envoi']
  const [courante, setCourante] = useState(0)
  const [fichiers, setFichiers] = useState<Partial<Record<PieceKyc, File>>>({})
  const depot = useDeposerDossier()
  const aCompleter = etat.statut_kyc === 'a_completer'
  const erreursServeur = isAxiosError<{ errors?: Record<string, string[]> }>(depot.error)
    ? (depot.error.response?.data?.errors ?? {})
    : {}

  const etape = etapes[courante]
  const etapeComplete = etape ? etape.pieces.every((piece) => fichiers[piece]) : true

  return (
    <div>
      <p className="mb-2 inline-flex items-center gap-2 text-sm font-bold tracking-[0.14em] text-primary uppercase">
        <span aria-hidden="true" className="h-px w-6 bg-accent" />
        Vérification d’identité
      </p>
      <h1 className="text-3xl font-bold sm:text-4xl">
        {aCompleter ? 'Complétez votre dossier' : 'Vérifions votre identité'}
      </h1>
      <p className="mt-3 mb-8 text-text-muted">
        Obligatoire pour prêter et emprunter sur Lendly. Vos documents sont stockés de façon privée et ne sont jamais
        visibles par les autres membres.
      </p>

      {aCompleter && etat.dernier_dossier && (
        <div className="mb-8 rounded-2xl border border-error/30 bg-error-bg p-5">
          <p className="flex items-center gap-2 font-bold text-error">
            <AlertCircle size={18} aria-hidden="true" />
            Votre dossier est à compléter
          </p>
          {etat.dernier_dossier.motif_a_completer && (
            <p className="mt-2 text-sm text-text">Motif : {etat.dernier_dossier.motif_a_completer}</p>
          )}
          <p className="mt-3 text-sm font-semibold text-ink">Pièces à renvoyer :</p>
          <ul className="mt-1 list-inside list-disc text-sm text-text">
            {etat.pieces_a_deposer.map((piece) => (
              <li key={piece}>{libellesPieces[piece]}</li>
            ))}
          </ul>
        </div>
      )}

      <BarreEtapes etapes={intitules} courante={courante} />

      {etape ? (
        <section aria-labelledby="etape-titre">
          <h2 id="etape-titre" className="text-2xl font-bold">
            {etape.titre}
          </h2>
          <p className="mt-1 mb-6 text-sm text-text-muted">{etape.description}</p>
          <div className="grid gap-5">
            {etape.pieces.map((piece) => (
              <ZoneDepot
                key={piece}
                libelle={libellesPieces[piece]}
                consigne={
                  piece === 'justificatif_activite'
                    ? 'JPG, PNG, WEBP ou PDF · 5 Mo maximum'
                    : 'JPG, PNG ou WEBP · 5 Mo maximum'
                }
                pdfAccepte={piece === 'justificatif_activite'}
                fichier={fichiers[piece] ?? null}
                onChange={(fichier) =>
                  setFichiers((precedent) => {
                    const suivant = { ...precedent }
                    if (fichier) suivant[piece] = fichier
                    else delete suivant[piece]
                    return suivant
                  })
                }
                erreurServeur={erreursServeur[piece]?.[0]}
              />
            ))}
          </div>
        </section>
      ) : (
        <section aria-labelledby="envoi-titre">
          <h2 id="envoi-titre" className="text-2xl font-bold">
            Vérifiez et envoyez
          </h2>
          <ul className="mt-5 divide-y divide-border rounded-2xl border border-border">
            {etat.pieces_a_deposer.map((piece) => (
              <li key={piece} className="flex items-center gap-3 px-4 py-3 text-sm">
                <FileCheck2 size={18} className="shrink-0 text-mint-ink" aria-hidden="true" />
                <span className="font-semibold text-ink">{libellesPieces[piece]}</span>
                <span className="ml-auto truncate text-text-muted">{fichiers[piece]?.name}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-text-muted">
            Après l’envoi, votre dossier passe en vérification. Vous serez prévenu dès qu’il est traité.
          </p>
          <div className="mt-4">
            <FormError
              message={
                depot.error && Object.keys(erreursServeur).length === 0 ? extraireMessageErreur(depot.error) : null
              }
            />
            {Object.keys(erreursServeur).length > 0 && (
              <p role="alert" className="mb-4 rounded-xl bg-error-bg px-3 py-3 text-sm text-error">
                Certaines pièces sont invalides : revenez aux étapes précédentes pour les remplacer.
              </p>
            )}
          </div>
        </section>
      )}

      <div className="mt-8 flex items-center justify-between gap-3">
        {courante > 0 ? (
          <button
            type="button"
            onClick={() => setCourante((index) => index - 1)}
            className="inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-border px-5 font-bold text-text transition hover:border-primary hover:text-primary"
          >
            <ArrowLeft size={18} aria-hidden="true" />
            Retour
          </button>
        ) : (
          <span />
        )}
        {etape ? (
          <button
            type="button"
            onClick={() => setCourante((index) => index + 1)}
            disabled={!etapeComplete}
            className="inline-flex min-h-12 items-center gap-2 rounded-full bg-navy px-6 font-bold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:bg-surface disabled:text-text-muted"
          >
            Continuer
            <ArrowRight size={18} aria-hidden="true" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => depot.mutate(fichiers)}
            disabled={depot.isPending}
            className="inline-flex min-h-12 items-center gap-2 rounded-full bg-cta px-6 font-bold text-white transition hover:bg-cta-hover disabled:opacity-60"
          >
            <Send size={18} aria-hidden="true" />
            {depot.isPending ? 'Envoi…' : 'Envoyer mon dossier'}
          </button>
        )}
      </div>
    </div>
  )
}

export function Verification() {
  const { data: etat, isLoading, isError, error, refetch, isFetching } = useVerification()
  const [parametres] = useSearchParams()
  const retour = redirectionSure(parametres.get('retour'))

  return (
    <MiseEnPageAuth
      largeur="large"
      accroche={
        <>
          La confiance, <span className="text-accent">ça se vérifie.</span>
        </>
      }
      points={[
        'Chaque membre fait vérifier son identité',
        'Vos documents restent privés et ne sont jamais publiés',
        'Une seule vérification pour prêter et emprunter',
      ]}
    >
      {isLoading && (
        <Chargement libelle="Chargement de votre vérification…">
          <Skeleton className="mb-3 h-10 w-3/4 rounded-2xl" />
          <Skeleton className="mb-8 h-4 w-full" />
          <SqueletteFormulaire champs={3} />
        </Chargement>
      )}

      {isError && (
        <ErrorState
          titre="Impossible de charger votre vérification"
          erreur={error}
          onReessayer={() => refetch()}
          enCours={isFetching}
        />
      )}

      {etat?.statut_kyc === 'verifie' && (
        <div>
          <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-mint text-mint-ink">
            <BadgeCheck size={28} aria-hidden="true" />
          </span>
          <h1 className="mt-5 text-3xl font-bold sm:text-4xl">Votre identité est vérifiée</h1>
          <p className="mt-3 text-text-muted">
            Merci ! Vous pouvez désormais prêter vos objets et réserver ceux des autres membres.
          </p>
          <LienRetour retour={retour} />
        </div>
      )}

      {etat?.statut_kyc === 'en_attente' && <SuiviDossier etat={etat} retour={retour} />}

      {etat && (etat.statut_kyc === 'non_verifie' || etat.statut_kyc === 'a_completer') && (
        <FormulaireDossier etat={etat} />
      )}
    </MiseEnPageAuth>
  )
}
