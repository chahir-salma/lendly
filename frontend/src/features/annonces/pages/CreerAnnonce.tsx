import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import type { ChangeEvent } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { Button } from '../../../components/Button'
import { FormError } from '../../../components/FormError'
import { Layout } from '../../../components/Layout'
import { TextField } from '../../../components/TextField'
import { extraireMessageErreur } from '../../../lib/erreurs'
import type { Annonce } from '../../../types/annonce'
import { useCategories } from '../hooks/useCategories'
import { useCreateAnnonce } from '../hooks/useCreateAnnonce'
import { useUploadAnnoncePhoto } from '../hooks/useUploadAnnoncePhoto'

const schemaAnnonce = z.object({
  titre: z.string().min(1, 'Le titre est requis.'),
  description: z.string().min(1, 'La description est requise.'),
  type_offre: z.enum(['location', 'pret']),
  prix_par_jour: z.coerce.number().min(0).optional(),
  ville: z.string().optional(),
  id_categorie: z.coerce.number().min(1, 'La categorie est requise.'),
})

type FormulaireAnnonceSaisie = z.input<typeof schemaAnnonce>
type FormulaireAnnonce = z.output<typeof schemaAnnonce>

export function CreerAnnonce() {
  const navigate = useNavigate()
  const { data: categories } = useCategories()
  const { mutate: creer, isPending, error } = useCreateAnnonce()
  const [annonceCreee, setAnnonceCreee] = useState<Annonce | null>(null)
  const uploadPhoto = useUploadAnnoncePhoto(annonceCreee?.id ?? 0)

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormulaireAnnonceSaisie, unknown, FormulaireAnnonce>({
    resolver: zodResolver(schemaAnnonce),
    defaultValues: { type_offre: 'location' },
  })

  const typeOffre = watch('type_offre')

  const onSubmit = (donnees: FormulaireAnnonce) => {
    creer(donnees, { onSuccess: (annonce) => setAnnonceCreee(annonce) })
  }

  const onAjouterPhoto = (evenement: ChangeEvent<HTMLInputElement>) => {
    const fichier = evenement.target.files?.[0]
    if (fichier) {
      uploadPhoto.mutate(fichier)
    }
  }

  if (annonceCreee) {
    return (
      <Layout>
        <h1 className="text-2xl">Annonce creee</h1>
        <p className="mb-4">Votre annonce « {annonceCreee.titre} » a ete envoyee a la moderation.</p>
        <div className="mb-4 flex flex-col gap-1 text-left">
          <label htmlFor="photo" className="text-sm font-semibold text-text">
            Ajouter une photo
          </label>
          <input id="photo" type="file" accept="image/*" onChange={onAjouterPhoto} />
        </div>
        <FormError message={uploadPhoto.error ? extraireMessageErreur(uploadPhoto.error) : null} />
        <Button type="button" onClick={() => navigate('/mes-annonces')}>
          Voir mes annonces
        </Button>
      </Layout>
    )
  }

  return (
    <Layout>
      <h1 className="mb-6 text-2xl">Creer une annonce</h1>
      <form onSubmit={handleSubmit(onSubmit)}>
        <FormError message={error ? extraireMessageErreur(error) : null} />
        <TextField label="Titre" erreur={errors.titre?.message} {...register('titre')} />

        <div className="mb-4 flex flex-col gap-1 text-left">
          <label htmlFor="description" className="text-sm font-semibold text-text">
            Description
          </label>
          <textarea
            id="description"
            className="min-h-28 rounded-xl border border-border bg-bg px-3 py-2 text-text transition focus:border-primary focus:ring-4 focus:ring-primary-light focus:outline-none"
            {...register('description')}
          />
          {errors.description && <p className="text-xs text-error">{errors.description.message}</p>}
        </div>

        <div className="mb-4 flex flex-col gap-1 text-left">
          <label htmlFor="type_offre" className="text-sm font-semibold text-text">
            Type d'offre
          </label>
          <select
            id="type_offre"
            className="min-h-11 rounded-xl border border-border bg-bg px-3 text-text focus:border-primary focus:ring-4 focus:ring-primary-light focus:outline-none"
            {...register('type_offre')}
          >
            <option value="location">Location</option>
            <option value="pret">Pret (gratuit)</option>
          </select>
        </div>

        {typeOffre === 'location' && (
          <TextField
            label="Prix par jour"
            type="number"
            step="0.01"
            erreur={errors.prix_par_jour?.message}
            {...register('prix_par_jour')}
          />
        )}

        <TextField label="Ville" erreur={errors.ville?.message} {...register('ville')} />

        <div className="mb-4 flex flex-col gap-1 text-left">
          <label htmlFor="id_categorie" className="text-sm font-semibold text-text">
            Categorie
          </label>
          <select
            id="id_categorie"
            className="min-h-11 rounded-xl border border-border bg-bg px-3 text-text focus:border-primary focus:ring-4 focus:ring-primary-light focus:outline-none"
            defaultValue=""
            {...register('id_categorie')}
          >
            <option value="">Choisir...</option>
            {categories?.map((categorie) => (
              <option key={categorie.id} value={categorie.id}>
                {categorie.nom}
              </option>
            ))}
          </select>
          {errors.id_categorie && <p className="text-xs text-error">{errors.id_categorie.message}</p>}
        </div>

        <Button type="submit" disabled={isPending}>
          {isPending ? 'Creation...' : "Creer l'annonce"}
        </Button>
      </form>
    </Layout>
  )
}
