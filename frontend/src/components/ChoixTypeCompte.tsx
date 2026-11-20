import { Briefcase, User } from 'lucide-react'
import type { UseFormRegisterReturn } from 'react-hook-form'
import { useSecteurs } from '../hooks/useSecteurs'

interface ChoixTypeCompteProps {
  champType: UseFormRegisterReturn
  champSecteur: UseFormRegisterReturn
  typeCompte: string | undefined
  erreurType?: string
  erreurSecteur?: string
}

const options = [
  { valeur: 'particulier', libelle: 'Particulier', aide: 'Je prête ou j’emprunte à titre personnel', icone: User },
  { valeur: 'professionnel', libelle: 'Professionnel', aide: 'Artisan, entreprise, prestataire…', icone: Briefcase },
] as const

/** Choix particulier / professionnel, avec le secteur d'activite pour un pro. */
export function ChoixTypeCompte({
  champType,
  champSecteur,
  typeCompte,
  erreurType,
  erreurSecteur,
}: ChoixTypeCompteProps) {
  const { data: secteurs } = useSecteurs()

  return (
    <fieldset className="mb-4 text-left">
      <legend className="mb-2 text-sm font-semibold text-text">Type de compte</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {options.map(({ valeur, libelle, aide, icone: Icone }) => (
          <label
            key={valeur}
            className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${
              typeCompte === valeur ? 'border-navy bg-primary-light' : 'border-border hover:border-primary'
            }`}
          >
            <input type="radio" value={valeur} className="sr-only" {...champType} />
            <span
              className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                typeCompte === valeur ? 'bg-navy text-white' : 'bg-surface text-primary'
              }`}
            >
              <Icone size={18} aria-hidden="true" />
            </span>
            <span>
              <span className="block text-sm font-bold text-ink">{libelle}</span>
              <span className="text-xs text-text-muted">{aide}</span>
            </span>
          </label>
        ))}
      </div>
      {erreurType && <p className="mt-1 text-xs text-error">{erreurType}</p>}

      {typeCompte === 'professionnel' && (
        <div className="mt-4 flex flex-col gap-1">
          <label htmlFor="id_secteur" className="text-sm font-semibold text-text">
            Secteur d’activité
          </label>
          <select
            id="id_secteur"
            className="min-h-11 rounded-xl border border-border bg-bg px-3 text-text transition focus:border-primary focus:ring-4 focus:ring-primary-light focus:outline-none"
            aria-invalid={erreurSecteur ? true : undefined}
            defaultValue=""
            {...champSecteur}
          >
            <option value="" disabled>
              Choisissez votre secteur
            </option>
            {secteurs?.map((secteur) => (
              <option key={secteur.id} value={secteur.id}>
                {secteur.nom}
              </option>
            ))}
          </select>
          <p className="text-xs text-text-muted">Il aide les clients à trouver vos annonces.</p>
          {erreurSecteur && <p className="text-xs text-error">{erreurSecteur}</p>}
        </div>
      )}
    </fieldset>
  )
}
