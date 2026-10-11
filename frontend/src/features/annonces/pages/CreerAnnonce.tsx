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
        <h1>Annonce creee</h1>
        <p>Votre annonce « {annonceCreee.titre} » a ete envoyee a la moderation.</p>
        <div className="champ">
          <label htmlFor="photo">Ajouter une photo</label>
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
      <h1>Creer une annonce</h1>
      <form onSubmit={handleSubmit(onSubmit)}>
        <FormError message={error ? extraireMessageErreur(error) : null} />
        <TextField label="Titre" erreur={errors.titre?.message} {...register('titre')} />

        <div className="champ">
          <label htmlFor="description">Description</label>
          <textarea id="description" className="champ-input" {...register('description')} />
          {errors.description && <p className="champ-erreur">{errors.description.message}</p>}
        </div>

        <div className="champ">
          <label htmlFor="type_offre">Type d'offre</label>
          <select id="type_offre" className="champ-input" {...register('type_offre')}>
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

        <div className="champ">
          <label htmlFor="id_categorie">Categorie</label>
          <select id="id_categorie" className="champ-input" defaultValue="" {...register('id_categorie')}>
            <option value="">Choisir...</option>
            {categories?.map((categorie) => (
              <option key={categorie.id} value={categorie.id}>
                {categorie.nom}
              </option>
            ))}
          </select>
          {errors.id_categorie && <p className="champ-erreur">{errors.id_categorie.message}</p>}
        </div>

        <Button type="submit" disabled={isPending}>
          {isPending ? 'Creation...' : "Creer l'annonce"}
        </Button>
      </form>
    </Layout>
  )
}
