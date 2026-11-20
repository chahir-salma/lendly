import type { FieldErrors, UseFormRegister } from 'react-hook-form'
import { TextField } from '../../../components/TextField'
import { VILLES_SUGGEREES } from '../../../lib/miseEnPage'
import { useCategories } from '../hooks/useCategories'
import { classeChampAnnonce } from '../lib/formulaireAnnonce'
import type { FormulaireAnnonceSaisie } from '../lib/formulaireAnnonce'

interface ChampsAnnonceProps {
  register: UseFormRegister<FormulaireAnnonceSaisie>
  errors: FieldErrors<FormulaireAnnonceSaisie>
  typeOffre: string | undefined
}

/** Champs du formulaire d'annonce, partages par la creation et la modification. */
export function ChampsAnnonce({ register, errors, typeOffre }: ChampsAnnonceProps) {
  const { data: categories } = useCategories()

  return (
    <>
      <TextField label="Titre" erreur={errors.titre?.message} {...register('titre')} />

      <div className="mb-4 flex flex-col gap-1 text-left">
        <label htmlFor="description" className="text-sm font-semibold text-text">
          Description
        </label>
        <textarea
          id="description"
          rows={5}
          className={`${classeChampAnnonce} py-2`}
          aria-invalid={errors.description ? true : undefined}
          {...register('description')}
        />
        {errors.description && <p className="text-xs text-error">{errors.description.message}</p>}
      </div>

      <div className="mb-4 grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1 text-left">
          <label htmlFor="type_offre" className="text-sm font-semibold text-text">
            Type d’offre
          </label>
          <select id="type_offre" className={classeChampAnnonce} {...register('type_offre')}>
            <option value="location">Location (payante)</option>
            <option value="pret">Prêt (gratuit)</option>
          </select>
        </div>

        <div className="flex flex-col gap-1 text-left">
          <label htmlFor="id_categorie" className="text-sm font-semibold text-text">
            Catégorie
          </label>
          <select id="id_categorie" className={classeChampAnnonce} {...register('id_categorie')}>
            <option value="">Choisir…</option>
            {categories?.map((categorie) => (
              <option key={categorie.id} value={categorie.id}>
                {categorie.nom}
              </option>
            ))}
          </select>
          {errors.id_categorie && <p className="text-xs text-error">{errors.id_categorie.message}</p>}
        </div>
      </div>

      <div className="grid gap-x-4 sm:grid-cols-2">
        {typeOffre === 'location' && (
          <TextField
            label="Prix par jour (DH)"
            type="number"
            step="0.01"
            min="0"
            erreur={errors.prix_par_jour?.message}
            {...register('prix_par_jour')}
          />
        )}
        <TextField
          label="Ville"
          list="villes-annonce"
          autoComplete="address-level2"
          erreur={errors.ville?.message}
          {...register('ville')}
        />
        <datalist id="villes-annonce">
          {VILLES_SUGGEREES.map((ville) => (
            <option key={ville} value={ville} />
          ))}
        </datalist>
      </div>
    </>
  )
}
