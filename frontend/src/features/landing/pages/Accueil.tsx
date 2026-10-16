import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { accentIconClass, categoryChipClass } from '../../../lib/pastels'
import { useAnnonces } from '../../annonces/hooks/useAnnonces'
import { useCategories } from '../../annonces/hooks/useCategories'

// TODO: remplacer une fois le nom du site fourni
const NOM_SITE = '[Nom]'
const EMAIL_CONTACT = 'contact@example.com'

const iconesParSlug: Record<string, string> = {
  outillage: '🛠️',
  electromenager: '🧺',
  electronique: '📷',
  'sport-loisirs': '🚲',
  mode: '👗',
  puericulture: '🍼',
  vehicules: '🚗',
  autre: '📦',
}

const etapes = [
  {
    numero: '1',
    icone: '📝',
    titre: 'Publiez ou cherchez',
    description: 'Décrivez votre objet en quelques minutes, ou explorez les annonces près de chez vous.',
  },
  {
    numero: '2',
    icone: '📅',
    titre: 'Réservez en confiance',
    description: 'Consultez les disponibilités, échangez via la messagerie, puis validez la réservation.',
  },
  {
    numero: '3',
    icone: '🤝',
    titre: 'Récupérez et rendez',
    description: 'Récupérez l’objet, profitez-en, puis rendez-le à la date convenue. Simple, non ?',
  },
] as const

const fonctionnalites = [
  {
    icone: '🔍',
    titre: 'Annonces et recherche filtrée',
    description: 'Trouvez l’objet qu’il vous faut en filtrant par ville, catégorie et disponibilité.',
  },
  {
    icone: '📅',
    titre: 'Réservation simplifiée',
    description: 'Vérifiez les disponibilités et réservez en quelques clics, sans échanges interminables.',
  },
  {
    icone: '💬',
    titre: 'Messagerie intégrée',
    description: 'Échangez directement avec le propriétaire ou l’emprunteur, avant et pendant la location.',
  },
  {
    icone: '🔒',
    titre: 'Paiement sécurisé',
    description:
      'Les locations payantes passent par un prestataire reconnu. Aucune donnée bancaire ne transite par nos serveurs.',
  },
  {
    icone: '👛',
    titre: 'Wallet et historique',
    description: 'Suivez votre solde et l’historique de vos transactions depuis votre compte, à tout moment.',
  },
  {
    icone: '✅',
    titre: 'Identité vérifiée',
    description:
      'Chaque profil peut être vérifié (CIN + selfie) et validé manuellement par notre équipe d’administration.',
  },
] as const

const questions = [
  {
    question: `Comment fonctionne ${NOM_SITE} ?`,
    reponse:
      'Vous publiez une annonce pour un objet à louer ou à prêter, ou vous recherchez un article disponible près de vous. Vous réservez ensuite directement depuis la plateforme, sans intermédiaire.',
  },
  {
    question: 'Les paiements sont-ils sécurisés ?',
    reponse: `Oui. Les paiements en ligne passent par un prestataire de paiement sécurisé. ${NOM_SITE} ne stocke jamais vos informations bancaires.`,
  },
  {
    question: 'Comment est vérifiée l’identité des utilisateurs ?',
    reponse:
      'Chaque utilisateur peut soumettre sa CIN et un selfie. Un administrateur valide ou refuse manuellement la demande, afin de garantir la fiabilité des échanges.',
  },
  {
    question: 'Que faire en cas de problème avec une réservation ?',
    reponse:
      'Vous pouvez ouvrir un litige directement depuis votre réservation. Une équipe d’administration le prend en charge et vous accompagne jusqu’à la résolution.',
  },
] as const

const titreSection =
  'relative mb-12 pb-4 text-center text-3xl font-bold sm:text-4xl after:absolute after:bottom-0 after:left-1/2 after:h-[3px] after:w-10 after:-translate-x-1/2 after:rounded-full after:bg-primary after:content-[""]'

export function Accueil() {
  const navigate = useNavigate()
  const { data: categories } = useCategories()
  const { data: resultatAnnonces } = useAnnonces({ par_page: 1 })

  const onRechercher = (evenement: FormEvent<HTMLFormElement>) => {
    evenement.preventDefault()
    const ville = new FormData(evenement.currentTarget).get('ville')
    const parametres = ville ? `?ville=${encodeURIComponent(String(ville))}` : ''
    navigate(`/annonces${parametres}`)
  }

  return (
    <div>
      {/* ---------- HERO ---------- */}
      <section aria-labelledby="hero-titre" className="border-b border-border bg-bg px-4 pt-20 pb-16 text-center">
        <div className="mx-auto max-w-2xl">
          <span className="text-sm font-bold tracking-wide text-primary uppercase">
            Louer, prêter, emprunter — près de chez vous
          </span>

          <h1 id="hero-titre" className="mt-4 mb-5 text-5xl leading-[1.05] font-bold sm:text-6xl">
            Donnez une seconde vie à vos objets
          </h1>

          <p className="mx-auto mb-9 max-w-lg text-lg leading-relaxed text-text-muted">
            {NOM_SITE} met en relation des particuliers pour louer, prêter ou emprunter des articles du quotidien.
            Gratuit, sans engagement, et à deux pas de chez vous.
          </p>

          <form
            onSubmit={onRechercher}
            className="mx-auto flex max-w-lg flex-col gap-2 rounded-full border border-border bg-bg p-2 shadow-soft-lg sm:flex-row"
          >
            <label htmlFor="recherche-ville" className="sr-only">
              Ville de recherche
            </label>
            <input
              id="recherche-ville"
              name="ville"
              type="text"
              placeholder="Dans quelle ville cherchez-vous ?"
              className="min-h-11 flex-1 rounded-full border-none bg-transparent px-4 text-text placeholder:text-text-muted focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-primary px-6 font-bold text-white transition hover:bg-primary-hover"
            >
              Rechercher
            </button>
          </form>

          {categories && categories.length > 0 && (
            <div className="mt-7 flex flex-wrap justify-center gap-2">
              {categories.map((categorie) => (
                <Link
                  key={categorie.id}
                  to={`/annonces?id_categorie=${categorie.id}`}
                  className={categoryChipClass('no-underline transition hover:border-primary hover:text-primary')}
                >
                  <span aria-hidden="true">{iconesParSlug[categorie.slug] ?? '📦'}</span>
                  {categorie.nom}
                </Link>
              ))}
            </div>
          )}

          <p className="mt-7 text-sm text-text-muted">
            Vous avez un objet à louer ou à prêter ?{' '}
            <Link to="/annonces/creer" className="font-semibold text-primary hover:underline">
              Publiez votre annonce en 2 minutes →
            </Link>
          </p>
        </div>
      </section>

      {/* ---------- CHIFFRES CLÉS ---------- */}
      <section aria-label="Chiffres clés" className="border-b border-border bg-surface px-4 py-10">
        <div className="mx-auto grid max-w-4xl grid-cols-1 gap-8 text-center sm:grid-cols-3">
          <div>
            <p className="mb-1 text-4xl font-bold text-ink">{resultatAnnonces?.meta.total ?? '—'}</p>
            <p className="m-0 text-sm text-text-muted">annonces disponibles</p>
          </div>
          <div>
            <p className="mb-1 text-4xl font-bold text-ink">{categories?.length ?? '—'}</p>
            <p className="m-0 text-sm text-text-muted">catégories d'objets</p>
          </div>
          <div>
            <p className="mb-1 text-4xl font-bold text-ink">100%</p>
            <p className="m-0 text-sm text-text-muted">paiements sécurisés</p>
          </div>
        </div>
      </section>

      {/* ---------- COMMENT ÇA MARCHE ---------- */}
      <section aria-labelledby="etapes-titre" className="mx-auto max-w-5xl px-4 py-20">
        <h2 id="etapes-titre" className={titreSection}>
          Comment ça marche ?
        </h2>
        <ol className="grid grid-cols-1 gap-10 sm:grid-cols-3">
          {etapes.map((etape, index) => (
            <li key={etape.numero} className="relative flex flex-col items-center text-center">
              <span
                aria-hidden="true"
                className={accentIconClass('mb-4 inline-flex h-16 w-16 items-center justify-center rounded-2xl text-3xl')}
              >
                {etape.icone}
              </span>
              <span className="mb-1 text-xs font-bold tracking-wider text-text-muted uppercase">
                Étape {etape.numero}
              </span>
              <h3 className="mb-2 text-lg font-bold">{etape.titre}</h3>
              <p className="m-0 max-w-xs text-sm leading-relaxed text-text-muted">{etape.description}</p>

              {index < etapes.length - 1 && (
                <span aria-hidden="true" className="absolute top-8 -right-5 hidden h-px w-10 bg-border sm:block" />
              )}
            </li>
          ))}
        </ol>
      </section>

      {/* ---------- FONCTIONNALITÉS ---------- */}
      <section
        id="fonctionnalites"
        aria-labelledby="fonctionnalites-titre"
        className="border-y border-border bg-surface px-4 py-20"
      >
        <div className="mx-auto max-w-5xl">
          <h2 id="fonctionnalites-titre" className={titreSection}>
            Tout ce qu’il vous faut
          </h2>
          <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {fonctionnalites.map((fonctionnalite) => (
              <li
                key={fonctionnalite.titre}
                className="rounded-2xl border border-border bg-bg p-6 transition hover:shadow-soft-lg"
              >
                <span
                  aria-hidden="true"
                  className={accentIconClass('mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl text-xl')}
                >
                  {fonctionnalite.icone}
                </span>
                <h3 className="mb-2 text-base font-bold">{fonctionnalite.titre}</h3>
                <p className="m-0 text-sm leading-relaxed text-text-muted">{fonctionnalite.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- CTA ---------- */}
      <section className="px-4 py-20">
        <div className="mx-auto max-w-4xl rounded-3xl bg-primary px-6 py-14 text-center">
          <h2 className="mb-3 text-2xl font-bold text-white sm:text-3xl">
            Prêt à donner une seconde vie à vos objets ?
          </h2>
          <p className="mx-auto mb-8 max-w-md text-base text-white/85">
            Publiez votre première annonce en quelques minutes, ou explorez ce qui est disponible autour de vous.
          </p>
          <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              to="/annonces/creer"
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-white px-6 font-bold text-primary no-underline transition hover:bg-white/90"
            >
              Publier une annonce
            </Link>
            <Link
              to="/annonces"
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-white/40 px-6 font-bold text-white no-underline transition hover:bg-white/10"
            >
              Explorer les annonces
            </Link>
          </div>
        </div>
      </section>

      {/* ---------- FAQ ---------- */}
      <section id="faq" aria-labelledby="faq-titre" className="mx-auto max-w-3xl px-4 py-20">
        <h2 id="faq-titre" className={titreSection}>
          Questions fréquentes
        </h2>
        <div className="divide-y divide-border border-y border-border">
          {questions.map((item) => (
            <details key={item.question} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-bold transition hover:text-primary">
                <span>{item.question}</span>
                <span
                  aria-hidden="true"
                  className="shrink-0 text-xl font-normal text-primary transition-transform duration-300 group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="animate-fade-in mt-3 leading-7 text-text-muted">{item.reponse}</p>
            </details>
          ))}
        </div>
      </section>

      {/* ---------- CONTACT ---------- */}
      <section id="contact" aria-labelledby="contact-titre" className="mx-auto max-w-5xl px-4 pt-4 pb-24 text-center">
        <h2 id="contact-titre" className={titreSection}>
          Une question ?
        </h2>
        <p className="text-base text-text-muted">
          Écrivez-nous à{' '}
          <a
            href={`mailto:${EMAIL_CONTACT}`}
            className="border-b border-transparent font-semibold text-primary no-underline transition hover:border-primary"
          >
            {EMAIL_CONTACT}
          </a>
          , nous vous répondrons dans les plus brefs délais.
        </p>
      </section>
    </div>
  )
}
