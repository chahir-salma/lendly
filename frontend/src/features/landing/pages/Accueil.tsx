import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { accentIconClass, categoryChipClass } from '../../../lib/pastels'
import { useCategories } from '../../annonces/hooks/useCategories'

const NOM_SITE = 'Lendly'

const iconesParSlug: Record<string, string> = {
  outillage: '🛠️',
  beaute: '💅',
  jardinage: '🌱',
  fete: '🎉',
  camping: '⛺',
  autre: '📦',
}

const classeBoutonPrincipal =
  'inline-flex min-h-11 items-center justify-center rounded-full bg-cta px-6 font-bold text-white no-underline transition hover:bg-cta-hover'
const classeBoutonSecondaire =
  'inline-flex min-h-11 items-center justify-center rounded-full border border-primary px-6 font-bold text-primary no-underline transition hover:bg-primary-light'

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

const parcours = [
  {
    icone: '📦',
    titre: 'Vous avez un objet qui dort ?',
    description:
      'Perceuse, tente, sono, tondeuse… Publiez-le en quelques minutes, louez-le ou prêtez-le, et gardez la main sur chaque demande.',
    action: 'Je prête',
    lien: '/annonces/creer',
    classe: classeBoutonPrincipal,
  },
  {
    icone: '🔍',
    titre: 'Besoin d’un objet pour quelques jours ?',
    description:
      'Inutile d’acheter ce qui ne servira qu’une fois. Trouvez-le près de chez vous et réservez-le en ligne.',
    action: 'J’emprunte',
    lien: '/annonces',
    classe: classeBoutonSecondaire,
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

const titreSection =
  'relative mb-12 pb-4 text-center text-3xl font-bold sm:text-4xl after:absolute after:bottom-0 after:left-1/2 after:h-[3px] after:w-10 after:-translate-x-1/2 after:rounded-full after:bg-accent after:content-[""]'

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
      {/* ---------- HERO ---------- */}
      <section aria-labelledby="hero-titre" className="border-b border-border bg-bg px-4 pt-20 pb-16 text-center">
        <div className="mx-auto max-w-2xl">
          <span className="text-sm font-bold tracking-wide text-primary uppercase">
            Louer, prêter, emprunter — près de chez vous
          </span>

          <h1 id="hero-titre" className="mt-4 mb-5 text-5xl leading-[1.05] font-bold sm:text-6xl">
            Prêtez ce qui dort, empruntez ce qu’il vous faut
          </h1>

          <p className="mx-auto mb-9 max-w-lg text-lg leading-relaxed text-text-muted">
            {NOM_SITE} met en relation particuliers et professionnels pour louer, prêter ou emprunter des objets
            près de chez vous, entre membres à l’identité vérifiée.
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
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-cta px-6 font-bold text-white transition hover:bg-cta-hover"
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
        </div>
      </section>

      {/* ---------- LE CONCEPT EN UN COUP D'ŒIL ---------- */}
      <section aria-labelledby="concept-titre" className="border-b border-border bg-surface px-4 py-20">
        <div className="mx-auto max-w-5xl">
          <h2 id="concept-titre" className={titreSection}>
            {NOM_SITE} en un coup d’œil
          </h2>

          <ul className="mb-12 grid grid-cols-1 gap-8 text-center sm:grid-cols-3">
            {piliers.map((pilier) => (
              <li key={pilier.titre} className="flex flex-col items-center">
                <span
                  aria-hidden="true"
                  className={accentIconClass('mb-3 inline-flex h-12 w-12 items-center justify-center rounded-xl text-xl')}
                >
                  {pilier.icone}
                </span>
                <h3 className="mb-1 text-lg font-bold">{pilier.titre}</h3>
                <p className="m-0 max-w-xs text-sm leading-relaxed text-text-muted">{pilier.description}</p>
              </li>
            ))}
          </ul>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {parcours.map((item) => (
              <div
                key={item.action}
                className="flex flex-col items-start rounded-2xl border border-border bg-bg p-7 shadow-soft"
              >
                <span aria-hidden="true" className="mb-3 text-3xl">
                  {item.icone}
                </span>
                <h3 className="mb-2 text-xl font-bold">{item.titre}</h3>
                <p className="mb-6 flex-1 text-sm leading-relaxed text-text-muted">{item.description}</p>
                <Link to={item.lien} className={item.classe}>
                  {item.action}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- COMMENT ÇA MARCHE ---------- */}
      <section id="comment-ca-marche" aria-labelledby="etapes-titre" className="mx-auto max-w-6xl px-4 py-20">
        <h2 id="etapes-titre" className={titreSection}>
          Comment ça marche ?
        </h2>
        <ol className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {etapes.map((etape, index) => (
            <li key={etape.titre} className="relative flex flex-col items-center text-center">
              <span
                aria-hidden="true"
                className={accentIconClass('mb-4 inline-flex h-16 w-16 items-center justify-center rounded-2xl text-3xl')}
              >
                {etape.icone}
              </span>
              <span className="mb-1 text-xs font-bold tracking-wider text-text-muted uppercase">
                Étape {index + 1}
              </span>
              <h3 className="mb-2 text-lg font-bold">{etape.titre}</h3>
              <p className="m-0 max-w-xs text-sm leading-relaxed text-text-muted">{etape.description}</p>

              {index < etapes.length - 1 && (
                <span aria-hidden="true" className="absolute top-8 -right-5 hidden h-px w-10 bg-border lg:block" />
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

      {/* ---------- À PROPOS ---------- */}
      {/* TODO: texte provisoire, a ajuster */}
      <section id="a-propos" aria-labelledby="a-propos-titre" className="mx-auto max-w-3xl px-4 py-20">
        <h2 id="a-propos-titre" className={titreSection}>
          À propos
        </h2>
        <div className="space-y-4 text-base leading-7 text-text-muted">
          <p>
            Une perceuse sert en moyenne quelques minutes dans toute sa vie. Une tente, un week-end par an. Pendant ce
            temps, quelqu’un près de chez vous en cherche une. {NOM_SITE} est né de ce constat : beaucoup d’objets
            dorment dans nos placards alors qu’ils pourraient servir.
          </p>
          <p>
            Nous sommes une jeune équipe basée au Maroc qui veut rendre le partage d’objets simple et sûr, entre
            particuliers comme entre professionnels. Vérification d’identité, paiement sécurisé, avis après chaque
            location : tout est pensé pour que vous puissiez prêter et emprunter en confiance.
          </p>
          <p>
            Moins d’achats inutiles, un petit revenu pour ceux qui prêtent, des économies pour ceux qui empruntent :
            c’est ce que nous voulons construire avec vous.
          </p>
        </div>
      </section>

      {/* ---------- CTA ---------- */}
      <section className="px-4 pb-20">
        <div className="mx-auto max-w-4xl rounded-3xl bg-navy px-6 py-14 text-center">
          <h2 className="mb-3 text-2xl font-bold text-white sm:text-3xl">Prêt à vous lancer ?</h2>
          <p className="mx-auto mb-8 max-w-md text-base text-white/85">
            Publiez votre premier objet en quelques minutes, ou trouvez ce qu’il vous faut autour de vous.
          </p>
          <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link to="/annonces/creer" className={classeBoutonPrincipal}>
              Je prête
            </Link>
            <Link
              to="/annonces"
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-white/40 px-6 font-bold text-white no-underline transition hover:bg-white/10"
            >
              J’emprunte
            </Link>
          </div>
        </div>
      </section>

      {/* ---------- FAQ ---------- */}
      <section id="faq" aria-labelledby="faq-titre" className="mx-auto max-w-3xl px-4 pb-24">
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
        <p className="mt-8 text-center text-base text-text-muted">
          Une autre question ?{' '}
          <a href="#contact" className="font-semibold text-primary hover:underline">
            Contactez-nous
          </a>
        </p>
      </section>
    </div>
  )
}
