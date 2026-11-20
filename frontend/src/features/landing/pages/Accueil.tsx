import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Logo } from '../../../components/Logo'
import { iconeCategorie } from '../../../lib/categories'
import { accentIconClass } from '../../../lib/pastels'
import { useCategories } from '../../annonces/hooks/useCategories'

const NOM_SITE = 'Lendly'

const classeBoutonPrincipal =
  'inline-flex min-h-11 items-center justify-center rounded-full bg-cta px-6 font-bold text-white no-underline shadow-soft transition hover:bg-cta-hover'
const classeBoutonSecondaire =
  'inline-flex min-h-11 items-center justify-center rounded-full border-2 border-primary px-6 font-bold text-primary no-underline transition hover:bg-primary hover:text-white'
const classeBoutonContourClair =
  'inline-flex min-h-11 items-center justify-center rounded-full border-2 border-white/40 px-6 font-bold text-white no-underline transition hover:bg-white/10'

const soulignement =
  'after:absolute after:bottom-0 after:h-[3px] after:w-10 after:rounded-full after:bg-accent after:content-[""]'
const titreSection = `relative mb-12 pb-4 text-center text-3xl font-bold sm:text-4xl after:left-1/2 after:-translate-x-1/2 ${soulignement}`
const titreSectionGauche = `relative mb-8 pb-4 text-3xl font-bold sm:text-4xl after:left-0 ${soulignement}`

const piliers = [
  {
    icone: '🔁',
    titre: 'Louer, prêter, emprunter',
    description: 'Mettez un objet en location, prêtez-le gratuitement, ou empruntez celui qu’il vous faut.',
  },
  {
    icone: '🤝',
    titre: 'Particuliers et professionnels',
    description: 'Voisins, artisans, prestataires : chacun peut proposer ou chercher du matériel.',
  },
  {
    icone: '✅',
    titre: 'Identité vérifiée obligatoire',
    description: 'Chaque membre fait vérifier son identité (CIN et selfie) par notre équipe.',
  },
] as const

const etapes = [
  {
    icone: '📝',
    titre: 'Je publie mon objet',
    description: 'Photos, description, prix ou prêt gratuit, disponibilités : votre annonce est prête en quelques minutes.',
  },
  {
    icone: '📩',
    titre: 'Je reçois une demande',
    description: 'Un membre vérifié souhaite réserver votre objet pour des dates précises. Vous êtes notifié.',
  },
  {
    icone: '👍',
    titre: 'J’accepte',
    description: 'Vous avez 24 h pour accepter ou refuser. Échangez via la messagerie si besoin.',
  },
  {
    icone: '🔑',
    titre: 'L’emprunteur paie et récupère l’objet',
    description: 'Le paiement passe par la plateforme (rien à payer pour un prêt), puis l’objet est remis.',
  },
] as const

const fonctionnalites = [
  {
    icone: '🔍',
    titre: 'Recherche filtrée',
    description: 'Filtrez par ville, catégorie et disponibilité pour trouver l’objet qu’il vous faut.',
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
    icone: '⭐',
    titre: 'Avis après chaque location',
    description: 'Propriétaire et emprunteur se notent mutuellement pour que la confiance se construise.',
  },
  {
    icone: '🛟',
    titre: 'Accompagnement en cas de litige',
    description: 'Un souci avec une réservation ? Notre équipe prend le relais jusqu’à la résolution.',
  },
] as const

const valeurs = ['Proximité', 'Confiance', 'Partage'] as const

const questions = [
  {
    question: `Comment fonctionne ${NOM_SITE} ?`,
    reponse:
      'Vous publiez une annonce pour un objet à louer ou à prêter, ou vous recherchez un objet disponible près de vous. Le propriétaire reçoit votre demande et a 24 h pour y répondre. Tout se passe sur la plateforme : réservation, messagerie et paiement.',
  },
  {
    question: 'Faut-il choisir entre prêter et emprunter ?',
    reponse:
      'Non. Un même compte permet de prêter et d’emprunter : il suffit de choisir « Je prête » ou « J’emprunte » selon votre besoin du moment.',
  },
  {
    question: 'Les paiements sont-ils sécurisés ?',
    reponse: `Oui. Les paiements en ligne passent par un prestataire de paiement sécurisé. ${NOM_SITE} ne stocke jamais vos informations bancaires.`,
  },
  {
    question: 'Comment est vérifiée l’identité des membres ?',
    reponse:
      'Chaque membre envoie sa CIN et un selfie, qui sont contrôlés par notre équipe. S’il manque une pièce ou qu’elle est illisible, nous vous indiquons quoi renvoyer.',
  },
  {
    question: 'Que faire en cas de problème avec une réservation ?',
    reponse:
      'Vous pouvez ouvrir un litige directement depuis votre réservation. Notre équipe le prend en charge et vous accompagne jusqu’à la résolution.',
  },
] as const

/** Anneau du logo en filigrane, pour habiller les fonds navy. */
function AnneauDecoratif({ className, avecPoint = true }: { className: string; avecPoint?: boolean }) {
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" className={`pointer-events-none absolute ${className}`}>
      <path
        d="M 144 48 A 68 68 0 1 1 88 33"
        fill="none"
        stroke="currentColor"
        strokeWidth="26"
        strokeLinecap="round"
      />
      {avecPoint && <circle cx="120" cy="25" r="15" className="fill-accent" />}
    </svg>
  )
}

export function Accueil() {
  const navigate = useNavigate()
  const { data: categories } = useCategories()

  const onRechercher = (evenement: FormEvent<HTMLFormElement>) => {
    evenement.preventDefault()
    const ville = new FormData(evenement.currentTarget).get('ville')
    const parametres = ville ? `?ville=${encodeURIComponent(String(ville))}` : ''
    navigate(`/annonces${parametres}`)
  }

  return (
    <div>
      {/* ---------- HERO (navy) ---------- */}
      <section
        aria-labelledby="hero-titre"
        className="relative overflow-hidden bg-navy px-4 pt-20 pb-24 text-center sm:pt-24 sm:pb-28"
      >
        <div aria-hidden="true" className="pointer-events-none absolute -top-32 -right-24 h-96 w-96 rounded-full bg-accent/25 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 -left-32 h-112 w-112 rounded-full bg-white/10 blur-3xl" />
        <AnneauDecoratif avecPoint={false} className="-bottom-16 -left-16 hidden h-72 w-72 text-white/5 lg:block" />
        <AnneauDecoratif className="top-16 right-10 hidden h-28 w-28 text-white/10 lg:block" />

        <div className="relative mx-auto max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-bold tracking-wide text-white uppercase">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-accent" />
            Louer, prêter, emprunter — près de chez vous
          </span>

          <h1 id="hero-titre" className="mt-6 mb-5 text-5xl leading-[1.05] font-bold text-white sm:text-6xl">
            Prêtez ce qui dort, <span className="text-accent">empruntez ce qu’il vous faut</span>
          </h1>

          <p className="mx-auto mb-10 max-w-xl text-lg leading-relaxed text-white/80">
            {NOM_SITE} met en relation particuliers et professionnels pour louer, prêter ou emprunter des objets
            près de chez vous, entre membres à l’identité vérifiée.
          </p>

          <form
            onSubmit={onRechercher}
            className="mx-auto flex max-w-xl flex-col gap-2 rounded-3xl bg-bg p-2 shadow-soft-lg sm:flex-row sm:rounded-full"
          >
            <label htmlFor="recherche-ville" className="sr-only">
              Ville de recherche
            </label>
            <input
              id="recherche-ville"
              name="ville"
              type="text"
              placeholder="Dans quelle ville cherchez-vous ?"
              className="min-h-12 flex-1 rounded-full border-none bg-transparent px-5 text-text placeholder:text-text-muted focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-cta px-7 font-bold text-white transition hover:bg-cta-hover"
            >
              Rechercher
            </button>
          </form>

          {categories && categories.length > 0 && (
            <div className="mt-8 flex flex-wrap justify-center gap-2">
              {categories.map((categorie) => (
                <Link
                  key={categorie.id}
                  to={`/annonces?id_categorie=${categorie.id}`}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 text-sm font-semibold text-white no-underline transition hover:border-white/40 hover:bg-white/20"
                >
                  <span aria-hidden="true">{iconeCategorie(categorie.slug)}</span>
                  {categorie.nom}
                </Link>
              ))}
            </div>
          )}

          <ul className="mt-10 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-white/75">
            <li>✓ Identité vérifiée</li>
            <li>✓ Paiement sécurisé</li>
            <li>✓ Réponse sous 24 h</li>
          </ul>
        </div>
      </section>

      {/* ---------- LE CONCEPT EN UN COUP D'ŒIL (blanc) ---------- */}
      <section aria-labelledby="concept-titre" className="bg-bg px-4 py-20 sm:py-24">
        <div className="mx-auto max-w-5xl">
          <h2 id="concept-titre" className={titreSection}>
            {NOM_SITE} en un coup d’œil
          </h2>

          <ul className="mb-14 grid grid-cols-1 gap-8 text-center sm:grid-cols-3">
            {piliers.map((pilier) => (
              <li key={pilier.titre} className="flex flex-col items-center">
                <span
                  aria-hidden="true"
                  className={accentIconClass('mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl text-2xl')}
                >
                  {pilier.icone}
                </span>
                <h3 className="mb-1 text-lg font-bold">{pilier.titre}</h3>
                <p className="m-0 max-w-xs text-sm leading-relaxed text-text-muted">{pilier.description}</p>
              </li>
            ))}
          </ul>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="relative flex flex-col items-start overflow-hidden rounded-3xl bg-navy p-8 shadow-soft-lg">
              <AnneauDecoratif className="-right-10 -bottom-10 h-40 w-40 text-white/10" />
              <span aria-hidden="true" className="mb-4 text-4xl">
                📦
              </span>
              <h3 className="mb-2 text-2xl font-bold text-white">Vous avez un objet qui dort ?</h3>
              <p className="mb-7 flex-1 text-base leading-relaxed text-white/80">
                Perceuse, tente, sono, tondeuse… Publiez-le en quelques minutes, louez-le ou prêtez-le, et gardez la
                main sur chaque demande.
              </p>
              <Link to="/annonces/creer" className={classeBoutonPrincipal}>
                Je prête
              </Link>
            </div>

            <div className="flex flex-col items-start rounded-3xl border border-border bg-surface p-8">
              <span aria-hidden="true" className="mb-4 text-4xl">
                🔍
              </span>
              <h3 className="mb-2 text-2xl font-bold">Besoin d’un objet pour quelques jours ?</h3>
              <p className="mb-7 flex-1 text-base leading-relaxed text-text-muted">
                Inutile d’acheter ce qui ne servira qu’une fois. Trouvez-le près de chez vous et réservez-le en ligne.
              </p>
              <Link to="/annonces" className={classeBoutonSecondaire}>
                J’emprunte
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- COMMENT ÇA MARCHE (teinté) ---------- */}
      <section
        id="comment-ca-marche"
        aria-labelledby="etapes-titre"
        className="border-y border-border bg-surface px-4 py-20 sm:py-24"
      >
        <div className="mx-auto max-w-6xl">
          <h2 id="etapes-titre" className={titreSection}>
            Comment ça marche ?
          </h2>
          <ol className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {etapes.map((etape, index) => (
              <li key={etape.titre} className="relative flex flex-col rounded-2xl bg-bg p-6 shadow-soft">
                <div className="mb-5 flex items-center justify-between">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-navy font-display text-lg font-bold text-white">
                    {index + 1}
                  </span>
                  <span aria-hidden="true" className="text-3xl">
                    {etape.icone}
                  </span>
                </div>
                <h3 className="mb-2 text-lg leading-snug font-bold">{etape.titre}</h3>
                <p className="m-0 text-sm leading-relaxed text-text-muted">{etape.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------- FONCTIONNALITÉS (blanc) ---------- */}
      <section id="fonctionnalites" aria-labelledby="fonctionnalites-titre" className="bg-bg px-4 py-20 sm:py-24">
        <div className="mx-auto max-w-5xl">
          <h2 id="fonctionnalites-titre" className={titreSection}>
            Tout ce qu’il vous faut
          </h2>
          <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {fonctionnalites.map((fonctionnalite) => (
              <li
                key={fonctionnalite.titre}
                className="rounded-2xl border border-border bg-bg p-6 transition hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-soft-lg"
              >
                <span
                  aria-hidden="true"
                  className={accentIconClass('mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl text-xl')}
                >
                  {fonctionnalite.icone}
                </span>
                <h3 className="mb-2 text-lg font-bold">{fonctionnalite.titre}</h3>
                <p className="m-0 text-sm leading-relaxed text-text-muted">{fonctionnalite.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- À PROPOS (teinté) ---------- */}
      {/* TODO: texte provisoire, a ajuster */}
      <section
        id="a-propos"
        aria-labelledby="a-propos-titre"
        className="border-y border-border bg-surface px-4 py-20 sm:py-24"
      >
        <div className="mx-auto grid max-w-5xl grid-cols-1 items-center gap-12 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <h2 id="a-propos-titre" className={titreSectionGauche}>
              À propos
            </h2>
            <div className="space-y-4 text-base leading-7 text-text">
              <p>
                Une perceuse sert en moyenne quelques minutes dans toute sa vie. Une tente, un week-end par an. Pendant
                ce temps, quelqu’un près de chez vous en cherche une. {NOM_SITE} est né de ce constat : beaucoup
                d’objets dorment dans nos placards alors qu’ils pourraient servir.
              </p>
              <p>
                Nous sommes une jeune équipe basée au Maroc qui veut rendre le partage d’objets simple et sûr, entre
                particuliers comme entre professionnels. Vérification d’identité, paiement sécurisé, avis après chaque
                location : tout est pensé pour que vous puissiez prêter et emprunter en confiance.
              </p>
              <p>
                Moins d’achats inutiles, un petit revenu pour ceux qui prêtent, des économies pour ceux qui
                empruntent : c’est ce que nous voulons construire avec vous.
              </p>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-3xl bg-navy p-10 text-center shadow-soft-lg">
            <div aria-hidden="true" className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full bg-accent/20 blur-3xl" />
            <div className="relative">
              <Logo size={88} showText={false} className="text-white" />
              <p className="mt-6 mb-6 font-display text-2xl leading-snug font-bold text-white">
                Le partage, en confiance.
              </p>
              <ul className="flex flex-wrap justify-center gap-2">
                {valeurs.map((valeur) => (
                  <li
                    key={valeur}
                    className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-sm font-semibold text-white"
                  >
                    <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent" />
                    {valeur}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- CTA (carte navy sur blanc) ---------- */}
      <section className="bg-bg px-4 py-20 sm:py-24">
        <div className="relative mx-auto max-w-4xl overflow-hidden rounded-3xl bg-navy px-6 py-14 text-center shadow-soft-lg sm:py-16">
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-accent/20 blur-3xl" />
          <AnneauDecoratif className="-top-8 -right-8 h-40 w-40 text-white/10" />
          <div className="relative">
            <h2 className="mb-3 text-3xl font-bold text-white sm:text-4xl">Prêt à vous lancer ?</h2>
            <p className="mx-auto mb-8 max-w-md text-base text-white/80">
              Publiez votre premier objet en quelques minutes, ou trouvez ce qu’il vous faut autour de vous.
            </p>
            <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link to="/annonces/creer" className={classeBoutonPrincipal}>
                Je prête
              </Link>
              <Link to="/annonces" className={classeBoutonContourClair}>
                J’emprunte
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- FAQ (teinté) ---------- */}
      <section id="faq" aria-labelledby="faq-titre" className="border-t border-border bg-surface px-4 py-20 sm:py-24">
        <div className="mx-auto max-w-3xl">
          <h2 id="faq-titre" className={titreSection}>
            Questions fréquentes
          </h2>
          <div className="flex flex-col gap-3">
            {questions.map((item) => (
              <details
                key={item.question}
                className="group rounded-2xl border border-border bg-bg px-6 py-5 shadow-soft transition open:shadow-soft-lg"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-bold text-ink transition hover:text-primary">
                  <span>{item.question}</span>
                  <span
                    aria-hidden="true"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-light text-xl font-normal text-primary transition-transform duration-300 group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="animate-fade-in mt-3 mb-0 leading-7 text-text-muted">{item.reponse}</p>
              </details>
            ))}
          </div>
          <p className="mt-10 text-center text-base text-text-muted">
            Une autre question ?{' '}
            <a href="#contact" className="font-semibold text-primary hover:underline">
              Contactez-nous
            </a>
          </p>
        </div>
      </section>
    </div>
  )
}
