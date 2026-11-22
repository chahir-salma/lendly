import { useState } from 'react'
import type { FormEvent } from 'react'
import {
  ArrowRight,
  Check,
  Clock,
  Hand,
  LayoutGrid,
  Lock,
  LocateFixed,
  MapPin,
  Search,
  ShieldCheck,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { CONTENEUR, VILLES_SUGGEREES } from '../../../lib/miseEnPage'
import { useCategories } from '../../annonces/hooks/useCategories'

const fondHalo = {
  backgroundImage: [
    'radial-gradient(55% 60% at 88% 18%, color-mix(in srgb, var(--color-accent) 30%, transparent), transparent 70%)',
    'radial-gradient(45% 55% at 0% 100%, rgba(143, 179, 219, 0.2), transparent 70%)',
  ].join(','),
}

const fondPoints = {
  backgroundImage: 'radial-gradient(rgba(255,255,255,0.09) 1px, transparent 1px)',
  backgroundSize: '22px 22px',
  maskImage: 'linear-gradient(to bottom, black 30%, transparent 95%)',
}

const garanties = [
  { icone: ShieldCheck, texte: 'Membres vérifiés' },
  { icone: Lock, texte: 'Paiement sécurisé' },
  { icone: Clock, texte: 'Réponse sous 24 h' },
] as const

const parcours = [
  {
    cle: 'preter',
    icone: Hand,
    surtitre: 'Je prête',
    titre: 'Rentabilisez les objets qui dorment',
    points: [
      'Vous fixez vous-même votre prix par jour',
      'Vous acceptez ou refusez chaque demande',
      'Des emprunteurs à l’identité vérifiée',
    ],
    action: 'Je prête',
    lien: '/annonces/creer',
  },
  {
    cle: 'emprunter',
    icone: Search,
    surtitre: 'J’emprunte',
    titre: 'Empruntez au lieu d’acheter',
    points: [
      'Des objets disponibles près de chez vous',
      'Une réponse du propriétaire sous 24 h',
      'Un paiement sécurisé sur la plateforme',
    ],
    action: 'J’emprunte',
    lien: '/annonces',
  },
] as const

function BarreRecherche() {
  const navigate = useNavigate()
  const { data: categories } = useCategories()
  const [localisationEnCours, setLocalisationEnCours] = useState(false)
  const [erreurLocalisation, setErreurLocalisation] = useState<string | null>(null)

  const onRechercher = (evenement: FormEvent<HTMLFormElement>) => {
    evenement.preventDefault()
    const donnees = new FormData(evenement.currentTarget)
    const parametres = new URLSearchParams()
    const ville = String(donnees.get('ville') ?? '').trim()
    const categorie = String(donnees.get('id_categorie') ?? '')

    if (ville) parametres.set('ville', ville)
    if (categorie) parametres.set('id_categorie', categorie)

    navigate(`/annonces${parametres.size ? `?${parametres}` : ''}`)
  }

  const rechercherAutourDeMoi = () => {
    if (!navigator.geolocation) {
      setErreurLocalisation('La géolocalisation n’est pas disponible sur ce navigateur.')
      return
    }

    setErreurLocalisation(null)
    setLocalisationEnCours(true)
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocalisationEnCours(false)
        const parametres = new URLSearchParams({
          latitude: position.coords.latitude.toFixed(5),
          longitude: position.coords.longitude.toFixed(5),
          rayon_km: '20',
        })
        navigate(`/annonces?${parametres}`)
      },
      () => {
        setLocalisationEnCours(false)
        setErreurLocalisation('Position introuvable. Autorisez la localisation ou saisissez une ville.')
      },
    )
  }

  return (
    <div className="mt-9">
      <form
        onSubmit={onRechercher}
        className="grid gap-2 rounded-3xl bg-bg p-2 text-left shadow-[0_20px_50px_-15px_rgba(0,0,0,0.5)] sm:grid-cols-[1.3fr_1fr_auto] sm:rounded-full"
      >
        <label className="flex min-h-14 items-center gap-3 rounded-full px-5 transition hover:bg-surface">
          <MapPin size={20} className="shrink-0 text-cta" aria-hidden="true" />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-xs font-bold text-ink">Où ?</span>
            <input
              name="ville"
              type="text"
              list="villes-suggerees"
              placeholder="Casablanca, Rabat…"
              autoComplete="address-level2"
              className="w-full border-none bg-transparent p-0 text-sm text-text placeholder:text-text-muted focus:outline-none"
            />
          </span>
        </label>
        <datalist id="villes-suggerees">
          {VILLES_SUGGEREES.map((ville) => (
            <option key={ville} value={ville} />
          ))}
        </datalist>

        <label className="flex min-h-14 items-center gap-3 rounded-full px-5 transition hover:bg-surface sm:border-l sm:border-border">
          <LayoutGrid size={20} className="shrink-0 text-cta" aria-hidden="true" />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-xs font-bold text-ink">Quoi ?</span>
            <select
              name="id_categorie"
              defaultValue=""
              className="w-full cursor-pointer border-none bg-transparent p-0 text-sm text-text focus:outline-none"
            >
              <option value="">Toutes les catégories</option>
              {categories?.map((categorie) => (
                <option key={categorie.id} value={categorie.id}>
                  {categorie.nom}
                </option>
              ))}
            </select>
          </span>
        </label>

        <button
          type="submit"
          className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full bg-cta px-7 font-bold text-white transition hover:bg-cta-hover"
        >
          <Search size={18} aria-hidden="true" />
          Rechercher
        </button>
      </form>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 lg:justify-start">
        <button
          type="button"
          onClick={rechercherAutourDeMoi}
          disabled={localisationEnCours}
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/25 px-4 text-sm font-semibold text-white transition hover:bg-white/10 disabled:opacity-60"
        >
          <LocateFixed size={16} aria-hidden="true" />
          {localisationEnCours ? 'Localisation…' : 'Autour de moi'}
        </button>
        {erreurLocalisation && (
          <p role="alert" className="text-sm text-white/80">
            {erreurLocalisation}
          </p>
        )}
      </div>
    </div>
  )
}

export function HeroAccueil() {
  return (
    <section aria-labelledby="hero-titre" className="relative isolate overflow-hidden bg-navy">
      <div aria-hidden="true" className="absolute inset-0 -z-10" style={fondHalo} />
      <div aria-hidden="true" className="absolute inset-0 -z-10" style={fondPoints} />

      <div
        className={`${CONTENEUR} grid items-center gap-12 pt-14 pb-16 sm:pt-20 lg:grid-cols-[1.1fr_1fr] lg:gap-14 lg:pb-24`}
      >
        <div className="text-center lg:text-left">
          <span className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.07] px-4 py-1.5 text-sm font-semibold text-white/90">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-accent" />
            Louer · Prêter · Emprunter près de chez vous
          </span>

          <h1
            id="hero-titre"
            className="mt-6 text-5xl leading-[1.04] font-bold tracking-tight text-white sm:text-6xl xl:text-7xl"
          >
            Prêtez ce qui dort, <span className="text-accent">empruntez</span> ce qu’il vous faut.
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-white/75 lg:mx-0">
            Lendly met en relation particuliers et professionnels pour louer des objets près de chez vous : prêtez les
            vôtres, empruntez ceux des autres, entre membres à l’identité vérifiée.
          </p>

          {/* Mobile et tablette : les deux actions principales tout de suite visibles */}
          <div className="mt-8 grid grid-cols-2 gap-3 lg:hidden">
            <Link
              to="/annonces/creer"
              className="inline-flex min-h-13 items-center justify-center gap-2 rounded-2xl bg-cta px-4 font-bold text-white no-underline shadow-soft transition hover:bg-cta-hover"
            >
              <Hand size={20} aria-hidden="true" />
              Je prête
            </Link>
            <Link
              to="/annonces"
              className="inline-flex min-h-13 items-center justify-center gap-2 rounded-2xl bg-white px-4 font-bold text-navy no-underline shadow-soft transition hover:bg-white/90"
            >
              <Search size={20} aria-hidden="true" />
              J’emprunte
            </Link>
          </div>

          <BarreRecherche />

          <ul className="mt-8 flex flex-wrap justify-center gap-x-7 gap-y-3 text-sm font-medium text-white/80 lg:justify-start">
            {garanties.map(({ icone: Icone, texte }) => (
              <li key={texte} className="inline-flex items-center gap-2">
                <Icone size={18} className="text-accent" aria-hidden="true" />
                {texte}
              </li>
            ))}
          </ul>
        </div>

        {/* Les deux parcours : l'action principale du site */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
          {parcours.map(({ cle, icone: Icone, surtitre, titre, points, action, lien }) => {
            const principal = cle === 'preter'

            return (
              <article
                key={cle}
                className={`relative flex flex-col rounded-3xl p-6 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.5)] sm:p-7 ${
                  principal ? 'bg-bg' : 'bg-white/[0.08] ring-1 ring-white/15 backdrop-blur'
                }`}
              >
                <div className="flex items-center gap-4">
                  <span
                    className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
                      principal ? 'bg-accent-light text-cta' : 'bg-white/10 text-accent'
                    }`}
                  >
                    <Icone size={24} strokeWidth={1.9} aria-hidden="true" />
                  </span>
                  <div>
                    <p
                      className={`text-xs font-bold tracking-[0.14em] uppercase ${principal ? 'text-cta' : 'text-white/70'}`}
                    >
                      {surtitre}
                    </p>
                    <h2 className={`text-xl leading-tight font-bold sm:text-2xl ${principal ? '' : 'text-white'}`}>
                      {titre}
                    </h2>
                  </div>
                </div>

                <ul className="mt-5 space-y-2.5">
                  {points.map((point) => (
                    <li
                      key={point}
                      className={`flex items-start gap-2.5 text-sm ${principal ? 'text-text' : 'text-white/85'}`}
                    >
                      <span
                        className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                          principal ? 'bg-navy text-white' : 'bg-accent text-navy'
                        }`}
                      >
                        <Check size={12} strokeWidth={3.5} aria-hidden="true" />
                      </span>
                      {point}
                    </li>
                  ))}
                </ul>

                <Link
                  to={lien}
                  className={`group mt-6 inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 font-bold no-underline transition sm:self-start ${
                    principal ? 'bg-cta text-white hover:bg-cta-hover' : 'bg-white text-navy hover:bg-white/90'
                  }`}
                >
                  {action}
                  <ArrowRight size={18} className="transition group-hover:translate-x-1" aria-hidden="true" />
                </Link>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
