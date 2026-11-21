import type { FieldErrors, UseFormRegister } from 'react-hook-form'
import { TextField } from '../../../components/TextField'
import { VILLES_SUGGEREES } from '../../../lib/miseEnPage'
import { useCategories } from '../hooks/useCategories'
import { classeChampAnnonce } from '../lib/formulaireAnnonce'
import type { FormulaireAnnonceSaisie } from '../lib/formulaireAnnonce'

interface ChampsAnnonceProps {
  register: UseFormRegister<FormulaireAnnonceSaisie>
  errors: FieldErrors<FormulaireAnnonceSaisie>
}

/** Champs du formulaire d'annonce, partages par la creation et la modification. */
export function ChampsAnnonce({ register, errors }: ChampsAnnonceProps) {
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

      <div className="grid gap-x-4 sm:grid-cols-2">
        <div className="mb-4 flex flex-col gap-1 text-left">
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

        <TextField
          label="Prix par jour (DH)"
          type="number"
          step="0.01"
          min="0.01"
          inputMode="decimal"
          erreur={errors.prix_par_jour?.message}
          {...register('prix_par_jour')}
        />
      </div>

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
    </>
  )
}
