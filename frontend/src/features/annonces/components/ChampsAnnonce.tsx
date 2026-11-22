import { Lock } from 'lucide-react'
import { lazy, Suspense, useCallback, useRef } from 'react'
import { useWatch } from 'react-hook-form'
import type { UseFormReturn } from 'react-hook-form'
import { geocoderInverse } from '../../../api/geocodageApi'
import { TextField } from '../../../components/TextField'
import { VILLES_SUGGEREES } from '../../../lib/miseEnPage'
import { useCategories } from '../hooks/useCategories'
import { classeChampAnnonce } from '../lib/formulaireAnnonce'
import type { FormulaireAnnonce, FormulaireAnnonceSaisie } from '../lib/formulaireAnnonce'
import type { Position } from './ChoixPosition'
import { Skeleton } from '../../../components/ui'

// Leaflet n'est charge que sur les pages qui affichent la carte.
const ChoixPosition = lazy(() => import('./ChoixPosition'))

interface ChampsAnnonceProps {
  formulaire: UseFormReturn<FormulaireAnnonceSaisie, unknown, FormulaireAnnonce>
}

/** Champs du formulaire d'annonce, partages par la creation et la modification. */
export function ChampsAnnonce({ formulaire }: ChampsAnnonceProps) {
  const {
    register,
    control,
    setValue,
    getValues,
    formState: { errors },
  } = formulaire
  const { data: categories } = useCategories()
  const [latitude, longitude] = useWatch({ control, name: ['latitude', 'longitude'] })
  const position: Position | null =
    typeof latitude === 'number' && typeof longitude === 'number' ? { latitude, longitude } : null
  // Dernieres valeurs remplies automatiquement : on ne remplace jamais une
  // saisie manuelle, seulement un champ vide ou deja rempli par la carte.
  const auto = useRef<{ ville?: string; quartier?: string }>({})
  // Seule la reponse du dernier repere place est prise en compte.
  const demande = useRef(0)

  const remplirSiLibre = useCallback(
    (champ: 'ville' | 'quartier', valeur: string | null) => {
      const actuelle = getValues(champ)?.trim() ?? ''
      if (valeur && (actuelle === '' || actuelle === auto.current[champ])) {
        setValue(champ, valeur, { shouldDirty: true })
        auto.current[champ] = valeur
      }
    },
    [getValues, setValue],
  )

  const changerPosition = useCallback(
    (nouvelle: Position | null) => {
      setValue('latitude', nouvelle ? Number(nouvelle.latitude.toFixed(7)) : null, { shouldDirty: true })
      setValue('longitude', nouvelle ? Number(nouvelle.longitude.toFixed(7)) : null, { shouldDirty: true })

      if (!nouvelle) {
        return
      }

      const numero = ++demande.current
      void geocoderInverse(nouvelle.latitude, nouvelle.longitude).then((lieu) => {
        if (lieu && numero === demande.current) {
          remplirSiLibre('ville', lieu.ville)
          remplirSiLibre('quartier', lieu.quartier)
        }
      })
    },
    [setValue, remplirSiLibre],
  )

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

      <fieldset className="mb-6">
        <legend className="mb-1 text-sm font-semibold text-text">Position de l’objet (facultatif)</legend>
        <p className="mb-3 text-xs text-text-muted">
          Elle permet aux membres proches de trouver votre objet. Les visiteurs ne voient qu’une zone d’environ 300 m.
        </p>
        <Suspense fallback={<Skeleton className="h-64 rounded-2xl sm:h-72" />}>
          <ChoixPosition position={position} onChange={changerPosition} />
        </Suspense>
      </fieldset>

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

      <div className="mb-6 rounded-2xl bg-surface p-4">
        <p className="mb-3 flex items-start gap-2 text-sm text-text-muted">
          <Lock size={16} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
          <span>
            <strong className="text-ink">Adresse exacte, jamais publique.</strong> Elle est communiquée uniquement à
            l’emprunteur, une fois sa réservation acceptée.
          </span>
        </p>
        <div className="grid gap-x-4 sm:grid-cols-2">
          <TextField label="Quartier (facultatif)" erreur={errors.quartier?.message} {...register('quartier')} />
          <TextField
            label="Adresse (facultatif)"
            autoComplete="street-address"
            erreur={errors.adresse?.message}
            {...register('adresse')}
          />
        </div>
      </div>
    </>
  )
}
