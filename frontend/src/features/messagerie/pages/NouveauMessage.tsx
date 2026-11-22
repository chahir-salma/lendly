import { ArrowLeft, ImageOff } from 'lucide-react'
import { useEffect } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { Layout } from '../../../components/Layout'
import { useAuth } from '../../../hooks/useAuth'
import { extraireMessageErreur } from '../../../lib/erreurs'
import { formaterMontant } from '../../../lib/prix'
import { useAnnonce } from '../../annonces/hooks/useAnnonce'
import { Composeur } from '../components/Composeur'
import { useConversationPourAnnonce, useDemarrerConversation } from '../hooks/useMessagerie'
import { Skeleton } from '../../../components/ui'

/**
 * Premier message au proprietaire d'une annonce. Si une conversation existe
 * deja, on y est redirige (une seule conversation par annonce et par membre).
 */
export function NouveauMessage() {
  const [parametres] = useSearchParams()
  const idAnnonce = Number(parametres.get('annonce'))
  const navigate = useNavigate()
  const { utilisateur } = useAuth()
  const annonce = useAnnonce(idAnnonce)
  const existante = useConversationPourAnnonce(idAnnonce)
  const demarrer = useDemarrerConversation(idAnnonce)

  useEffect(() => {
    if (existante.data) {
      navigate(`/messages/${existante.data.id}`, { replace: true })
    }
  }, [existante.data, navigate])

  // Ecrire exige une identite verifiee (le serveur le verifie aussi).
  if (utilisateur && utilisateur.statut_kyc !== 'verifie') {
    return (
      <Navigate to={`/verification?retour=${encodeURIComponent(`/messages/nouveau?annonce=${idAnnonce}`)}`} replace />
    )
  }

  if (!idAnnonce || annonce.isError) {
    return (
      <Layout wide>
        <div className="py-16 text-center">
          <h1 className="text-3xl font-bold">Annonce introuvable</h1>
          <Link to="/annonces" className="mt-6 inline-flex font-bold text-primary">
            Voir les annonces
          </Link>
        </div>
      </Layout>
    )
  }

  const details = annonce.data
  const estProprietaire = Boolean(utilisateur && details?.proprietaire && details.proprietaire.id === utilisateur.id)
  const photo = details?.photos.find((p) => p.est_principale) ?? details?.photos[0]

  return (
    <Layout wide>
      <div className="mx-auto max-w-2xl">
        <Link
          to={`/annonces/${idAnnonce}`}
          className="mb-6 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-text-muted no-underline hover:text-primary"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Retour à l’annonce
        </Link>
        <h1 className="text-3xl font-bold sm:text-4xl">
          Contacter {details?.proprietaire ? details.proprietaire.prenom : 'le propriétaire'}
        </h1>
        <p className="mt-2 mb-6 text-text-muted">
          Posez vos questions sur l’objet, sa disponibilité ou la remise. Pour réserver, utilisez le calendrier de
          l’annonce.
        </p>

        <div className="overflow-hidden rounded-3xl border border-border bg-bg shadow-soft">
          {details ? (
            <div className="flex items-center gap-4 border-b border-border p-4">
              <span className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl bg-surface">
                {photo ? (
                  <img src={photo.url_miniature} alt="" className="h-full w-full object-cover" />
                ) : (
                  <span className="flex h-full w-full items-center justify-center text-text-muted">
                    <ImageOff size={20} aria-hidden="true" />
                  </span>
                )}
              </span>
              <span className="min-w-0">
                <span className="block truncate font-bold text-ink">{details.titre}</span>
                <span className="block text-sm text-text-muted">
                  {formaterMontant(details.prix_par_jour)} / jour{details.ville ? ` · ${details.ville}` : ''}
                </span>
              </span>
            </div>
          ) : (
            <Skeleton className="m-4 h-16 rounded-2xl" />
          )}

          {estProprietaire ? (
            <p className="p-5 text-sm font-semibold text-text-muted">
              C’est votre annonce : vous ne pouvez pas vous écrire.
            </p>
          ) : (
            <Composeur
              placeholder="Bonjour, l’objet est-il disponible…"
              enCours={demarrer.isPending || existante.isLoading}
              erreur={demarrer.error ? extraireMessageErreur(demarrer.error) : null}
              onEnvoyer={(contenu) =>
                demarrer.mutate(contenu, {
                  onSuccess: (message) => navigate(`/messages/${message.id_conversation}`, { replace: true }),
                })
              }
            />
          )}
        </div>
      </div>
    </Layout>
  )
}
