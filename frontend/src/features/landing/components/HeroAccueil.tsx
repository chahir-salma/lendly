import type { FormEvent } from 'react'
import { BadgeCheck, Bell, Check, Clock, Drill, Heart, Lock, MapPin, Search, ShieldCheck, Star, Tent } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

const fondHalo = {
  backgroundImage: [
    'radial-gradient(55% 60% at 88% 18%, color-mix(in srgb, var(--color-accent) 30%, transparent), transparent 70%)',
    'radial-gradient(45% 55% at 0% 100%, color-mix(in srgb, #8fb3db 22%, transparent), transparent 70%)',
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

/**
 * Visuel du hero : maquette d'interface (annonce, notification) purement
 * illustrative, pas de donnees reelles.
 */
function VisuelHero() {
  return (
    <div aria-hidden="true" className="relative mx-auto h-[540px] w-full max-w-md select-none">
      {/* Carte annonce principale */}
      <div className="absolute top-12 left-1/2 w-[19rem] -translate-x-1/2 -rotate-2 rounded-[1.75rem] bg-bg p-3 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.55)]">
        <div className="relative flex h-48 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-primary-light to-surface">
          <div className="absolute -right-8 -bottom-10 h-36 w-36 rounded-full bg-accent/15" />
          <Drill size={92} strokeWidth={1.4} className="relative text-primary" />
          <span className="absolute top-3 left-3 rounded-full bg-bg/90 px-2.5 py-1 text-xs font-bold text-ink">
            Location
          </span>
          <span className="absolute top-3 right-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-bg/90 text-cta">
            <Heart size={16} fill="currentColor" />
          </span>
        </div>
        <div className="px-2 pt-4 pb-2">
          <p className="font-display text-lg leading-tight font-bold text-ink">Perceuse-visseuse 18V</p>
          <p className="mt-1 flex items-center gap-1 text-xs text-text-muted">
            <MapPin size={13} /> Casablanca · à 2 km
          </p>
          <div className="mt-3 flex items-center gap-2 border-t border-border pt-3">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-navy text-[11px] font-bold text-white">
              KB
            </span>
            <span className="text-xs font-semibold text-text">Karim B.</span>
            <BadgeCheck size={15} className="text-primary" />
            <span className="ml-auto inline-flex items-center gap-0.5 text-xs font-semibold text-text">
              <Star size={13} className="fill-accent text-accent" /> 4,9
            </span>
          </div>
          <div className="mt-3 flex items-center justify-between">
            <p className="text-ink">
              <span className="font-display text-2xl font-bold">20 DH</span>
              <span className="text-xs text-text-muted"> / jour</span>
            </p>
            <span className="rounded-full bg-cta px-4 py-2 text-xs font-bold text-white">Réserver</span>
          </div>
        </div>
      </div>

      {/* Carte pret gratuit */}
      <div className="absolute top-0 -right-2 flex w-52 rotate-3 items-center gap-3 rounded-2xl bg-bg p-3 shadow-soft-lg motion-safe:animate-flotter">
        <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent-light text-cta">
          <Tent size={22} />
        </span>
        <div>
          <p className="text-sm leading-tight font-bold text-ink">Tente 4 places</p>
          <span className="mt-1 inline-block rounded-full bg-mint px-2 py-0.5 text-[11px] font-bold text-mint-ink">
            Prêt gratuit
          </span>
        </div>
      </div>

      {/* Notification de demande */}
      <div
        className="absolute bottom-0 -left-6 flex w-64 items-center gap-3 rounded-2xl bg-bg p-3.5 shadow-soft-lg motion-safe:animate-flotter"
        style={{ animationDelay: '-3.5s' }}
      >
        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-navy text-white">
          <Bell size={18} />
        </span>
        <div className="min-w-0">
          <p className="text-sm leading-tight font-bold text-ink">Nouvelle demande</p>
          <p className="mt-0.5 text-xs text-text-muted">Sam. 12 → Dim. 13 · il y a 2 min</p>
        </div>
      </div>

      {/* Pastille acceptee */}
      <div className="absolute top-52 -left-4 inline-flex -rotate-3 items-center gap-1.5 rounded-full bg-mint px-3.5 py-2 text-xs font-bold text-mint-ink shadow-soft-lg">
        <Check size={14} strokeWidth={3} /> Demande acceptée
      </div>
    </div>
  )
}

export function HeroAccueil() {
  const navigate = useNavigate()

  const onRechercher = (evenement: FormEvent<HTMLFormElement>) => {
    evenement.preventDefault()
    const ville = new FormData(evenement.currentTarget).get('ville')
    const parametres = ville ? `?ville=${encodeURIComponent(String(ville))}` : ''
    navigate(`/annonces${parametres}`)
  }

  return (
    <section aria-labelledby="hero-titre" className="relative isolate overflow-hidden bg-navy">
      <div aria-hidden="true" className="absolute inset-0 -z-10" style={fondHalo} />
      <div aria-hidden="true" className="absolute inset-0 -z-10" style={fondPoints} />

      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 pt-16 pb-20 sm:pt-20 lg:grid-cols-[1.15fr_1fr] lg:gap-8 lg:pt-24 lg:pb-28">
        <div className="text-center lg:text-left">
          <span className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.07] px-4 py-1.5 text-sm font-semibold text-white/90 backdrop-blur">
            <span aria-hidden="true" className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full rounded-full bg-accent opacity-75 motion-safe:animate-ping" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
            </span>
            Louer · Prêter · Emprunter
          </span>

          <h1
            id="hero-titre"
            className="mt-7 text-5xl leading-[1.02] font-bold tracking-tight text-white sm:text-6xl lg:text-[4.4rem]"
          >
            Prêtez ce qui dort,{' '}
            <span className="text-accent">empruntez</span> ce qu’il vous faut.
          </h1>

          <p className="mx-auto mt-7 max-w-xl text-lg leading-relaxed text-white/75 lg:mx-0">
            Lendly met en relation particuliers et professionnels pour louer, prêter ou emprunter des objets près de
            chez vous, entre membres à l’identité vérifiée.
          </p>

          <form
            onSubmit={onRechercher}
            className="mx-auto mt-9 flex max-w-xl flex-col gap-2 rounded-2xl bg-bg p-2 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.5)] sm:flex-row lg:mx-0"
          >
            <label htmlFor="recherche-ville" className="sr-only">
              Ville de recherche
            </label>
            <div className="flex flex-1 items-center gap-3 px-4">
              <MapPin size={20} className="shrink-0 text-text-muted" aria-hidden="true" />
              <input
                id="recherche-ville"
                name="ville"
                type="text"
                placeholder="Dans quelle ville ?"
                className="min-h-12 w-full border-none bg-transparent text-text placeholder:text-text-muted focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-cta px-7 font-bold text-white transition hover:bg-cta-hover"
            >
              <Search size={18} aria-hidden="true" />
              Rechercher
            </button>
          </form>

          <ul className="mt-8 flex flex-wrap justify-center gap-x-7 gap-y-3 text-sm font-medium text-white/80 lg:justify-start">
            {garanties.map(({ icone: Icone, texte }) => (
              <li key={texte} className="inline-flex items-center gap-2">
                <Icone size={18} className="text-accent" aria-hidden="true" />
                {texte}
              </li>
            ))}
          </ul>
        </div>

        <div className="hidden md:block">
          <VisuelHero />
        </div>
      </div>
    </section>
  )
}
