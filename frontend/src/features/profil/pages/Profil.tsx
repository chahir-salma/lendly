import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import type { ChangeEvent } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { Button } from '../../../components/Button'
import { ChoixTypeCompte } from '../../../components/ChoixTypeCompte'
import { FormError } from '../../../components/FormError'
import { Layout } from '../../../components/Layout'
import { ErrorState, SqueletteProfil } from '../../../components/ui'
import { TextField } from '../../../components/TextField'
import { useLogout } from '../../auth/hooks/useLogout'
import { extraireMessageErreur } from '../../../lib/erreurs'
import { champsTypeCompte, verifierSecteur, versApiTypeCompte } from '../../../lib/typeCompte'
import { useChangePassword } from '../hooks/useChangePassword'
import { useProfil } from '../hooks/useProfil'
import { useUpdateProfil } from '../hooks/useUpdateProfil'
import { useUploadPhoto } from '../hooks/useUploadPhoto'

const schemaInformations = z
  .object({
    nom: z.string().min(1, 'Le nom est requis.'),
    prenom: z.string().min(1, 'Le prenom est requis.'),
    telephone: z.string().min(1, 'Le telephone est requis.'),
    ville: z.string().optional(),
    ...champsTypeCompte,
  })
  .superRefine(verifierSecteur)

type FormulaireInformations = z.infer<typeof schemaInformations>

const schemaMotDePasse = z
  .object({
    mot_de_passe_actuel: z.string().min(1, 'Le mot de passe actuel est requis.'),
    mot_de_passe: z
      .string()
      .min(8, 'Au moins 8 caracteres.')
      .regex(/[a-zA-Z]/, 'Doit contenir au moins une lettre.')
      .regex(/[0-9]/, 'Doit contenir au moins un chiffre.'),
    mot_de_passe_confirmation: z.string(),
  })
  .refine((donnees) => donnees.mot_de_passe === donnees.mot_de_passe_confirmation, {
    message: 'Les mots de passe ne correspondent pas.',
    path: ['mot_de_passe_confirmation'],
  })

type FormulaireMotDePasse = z.infer<typeof schemaMotDePasse>

export function Profil() {
  const navigate = useNavigate()
  const { data: utilisateur, isLoading, isError, error, refetch, isFetching } = useProfil()
  const miseAJour = useUpdateProfil()
  const changementMotDePasse = useChangePassword()
  const uploadPhoto = useUploadPhoto()
  const deconnexion = useLogout()

  const formulaireInfos = useForm<FormulaireInformations>({ resolver: zodResolver(schemaInformations) })
  const typeCompte = useWatch({ control: formulaireInfos.control, name: 'type_compte' })
  const formulaireMotDePasse = useForm<FormulaireMotDePasse>({ resolver: zodResolver(schemaMotDePasse) })

  useEffect(() => {
    if (utilisateur) {
      formulaireInfos.reset({
        nom: utilisateur.nom,
        prenom: utilisateur.prenom,
        telephone: utilisateur.telephone ?? '',
        ville: utilisateur.ville ?? '',
        type_compte: utilisateur.type_compte,
        id_secteur: utilisateur.id_secteur ? String(utilisateur.id_secteur) : '',
      })
    }
    // formulaireInfos est stable (react-hook-form), seul "utilisateur" doit redeclencher le reset.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [utilisateur])

  if (isError) {
    return (
      <Layout>
        <ErrorState
          titre="Impossible de charger votre profil"
          erreur={error}
          onReessayer={() => refetch()}
          enCours={isFetching}
        />
      </Layout>
    )
  }

  if (isLoading || !utilisateur) {
    return (
      <Layout>
        <SqueletteProfil />
      </Layout>
    )
  }

  const onDeconnexion = () => {
    deconnexion.mutate(undefined, { onSuccess: () => navigate('/connexion') })
  }

  const onChangerPhoto = (evenement: ChangeEvent<HTMLInputElement>) => {
    const fichier = evenement.target.files?.[0]
    if (fichier) {
      uploadPhoto.mutate(fichier)
    }
  }

  return (
    <Layout>
      <div className="mb-5 flex items-center gap-4">
        {utilisateur.photo_profil ? (
          <img
            src={utilisateur.photo_profil}
            alt="Photo de profil"
            className="h-18 w-18 rounded-full border border-border bg-primary-light object-cover"
          />
        ) : (
          <div className="h-18 w-18 rounded-full border border-border bg-primary-light" aria-hidden="true" />
        )}
        <div>
          <h1 className="m-0">
            {utilisateur.prenom} {utilisateur.nom}
          </h1>
          <p className="m-0 text-text-muted">
            <Link to="/mes-annonces" className="hover:underline">
              Mes annonces
            </Link>
          </p>
        </div>
      </div>

      <section className="mb-4 rounded-2xl border border-border bg-bg p-6 shadow-soft">
        <h2 className="mb-4 text-lg">Photo de profil</h2>
        <div className="mb-4 flex flex-col gap-1 text-left">
          <label htmlFor="photo" className="text-sm font-semibold text-text">
            Changer la photo
          </label>
          <input id="photo" type="file" accept="image/*" onChange={onChangerPhoto} />
        </div>
        <FormError message={uploadPhoto.error ? extraireMessageErreur(uploadPhoto.error) : null} />
      </section>

      <section className="mb-4 rounded-2xl border border-border bg-bg p-6 shadow-soft">
        <h2 className="mb-4 text-lg">Informations</h2>
        <form
          onSubmit={formulaireInfos.handleSubmit((donnees) =>
            miseAJour.mutate({ ...donnees, ...versApiTypeCompte(donnees) }),
          )}
        >
          <FormError message={miseAJour.error ? extraireMessageErreur(miseAJour.error) : null} />
          <TextField label="E-mail" name="email" value={utilisateur.email} disabled readOnly />
          <ChoixTypeCompte
            champType={formulaireInfos.register('type_compte')}
            champSecteur={formulaireInfos.register('id_secteur')}
            typeCompte={typeCompte}
            erreurType={formulaireInfos.formState.errors.type_compte?.message}
            erreurSecteur={formulaireInfos.formState.errors.id_secteur?.message}
          />
          <TextField
            label="Nom"
            erreur={formulaireInfos.formState.errors.nom?.message}
            {...formulaireInfos.register('nom')}
          />
          <TextField
            label="Prenom"
            erreur={formulaireInfos.formState.errors.prenom?.message}
            {...formulaireInfos.register('prenom')}
          />
          <TextField
            label="Telephone"
            erreur={formulaireInfos.formState.errors.telephone?.message}
            {...formulaireInfos.register('telephone')}
          />
          <TextField
            label="Ville"
            erreur={formulaireInfos.formState.errors.ville?.message}
            {...formulaireInfos.register('ville')}
          />
          <Button type="submit" disabled={miseAJour.isPending}>
            {miseAJour.isPending ? 'Enregistrement...' : 'Enregistrer'}
          </Button>
        </form>
      </section>

      <section className="mb-5 rounded-2xl border border-border bg-bg p-6 shadow-soft">
        <h2 className="mb-4 text-lg">Changer le mot de passe</h2>
        <form
          onSubmit={formulaireMotDePasse.handleSubmit((donnees) => {
            changementMotDePasse.mutate(donnees, {
              onSuccess: () => formulaireMotDePasse.reset(),
            })
          })}
        >
          <FormError message={changementMotDePasse.error ? extraireMessageErreur(changementMotDePasse.error) : null} />
          <TextField
            label="Mot de passe actuel"
            type="password"
            erreur={formulaireMotDePasse.formState.errors.mot_de_passe_actuel?.message}
            {...formulaireMotDePasse.register('mot_de_passe_actuel')}
          />
          <TextField
            label="Nouveau mot de passe"
            type="password"
            erreur={formulaireMotDePasse.formState.errors.mot_de_passe?.message}
            {...formulaireMotDePasse.register('mot_de_passe')}
          />
          <TextField
            label="Confirmer le nouveau mot de passe"
            type="password"
            erreur={formulaireMotDePasse.formState.errors.mot_de_passe_confirmation?.message}
            {...formulaireMotDePasse.register('mot_de_passe_confirmation')}
          />
          <Button type="submit" disabled={changementMotDePasse.isPending}>
            {changementMotDePasse.isPending ? 'Enregistrement...' : 'Changer le mot de passe'}
          </Button>
        </form>
      </section>

      <Button variant="secondary" onClick={onDeconnexion} disabled={deconnexion.isPending}>
        Se deconnecter
      </Button>
    </Layout>
  )
}
