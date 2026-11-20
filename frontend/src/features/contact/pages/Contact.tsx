import { zodResolver } from '@hookform/resolvers/zod'
import { CheckCircle2, Mail, MessageCircle, Phone, Send } from 'lucide-react'
import type { ReactNode } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { EnTetePage } from '../../../components/EnTetePage'
import { FormError } from '../../../components/FormError'
import {
  EMAIL_CONTACT,
  RESEAUX_SOCIAUX,
  TELEPHONE_CONTACT,
  WHATSAPP_CONTACT,
  lienTelephone,
  lienWhatsapp,
} from '../../../lib/coordonnees'
import { extraireMessageErreur } from '../../../lib/erreurs'
import { CONTENEUR } from '../../../lib/miseEnPage'
import { useEnvoyerContact } from '../hooks/useEnvoyerContact'

const schemaContact = z.object({
  nom: z.string().trim().min(1, 'Votre nom est requis.').max(100),
  email: z.string().trim().min(1, "L'e-mail est requis.").email('E-mail invalide.'),
  telephone: z.string().trim().max(30).optional(),
  sujet: z.string().trim().min(1, 'Le sujet est requis.').max(150),
  message: z.string().trim().min(10, 'Votre message doit faire au moins 10 caractères.').max(5000),
})

type FormulaireContact = z.infer<typeof schemaContact>

const classeChamp =
  'w-full rounded-2xl border border-border bg-bg px-4 text-text transition placeholder:text-text-muted focus:border-primary focus:ring-4 focus:ring-primary-light focus:outline-none'

interface ChampProps {
  id: string
  label: string
  erreur?: string
  optionnel?: boolean
  children: ReactNode
}

function Champ({ id, label, erreur, optionnel, children }: ChampProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold text-ink">
        {label} {optionnel && <span className="font-normal text-text-muted">(facultatif)</span>}
      </label>
      {children}
      {erreur && <p className="text-xs text-error">{erreur}</p>}
    </div>
  )
}

const reseaux = [
  {
    nom: 'Facebook',
    lien: RESEAUX_SOCIAUX.facebook,
    chemin: <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />,
  },
  {
    nom: 'Instagram',
    lien: RESEAUX_SOCIAUX.instagram,
    chemin: (
      <>
        <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
      </>
    ),
  },
  {
    nom: 'LinkedIn',
    lien: RESEAUX_SOCIAUX.linkedin,
    chemin: (
      <>
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
        <rect width="4" height="12" x="2" y="9" />
        <circle cx="4" cy="4" r="2" />
      </>
    ),
  },
] as const

export function Contact() {
  const { mutate, isPending, isSuccess, error, reset: reinitialiserEnvoi } = useEnvoyerContact()
  const {
    register,
    handleSubmit,
    getValues,
    reset,
    formState: { errors },
  } = useForm<FormulaireContact>({ resolver: zodResolver(schemaContact) })

  const onEnvoyer = (donnees: FormulaireContact) => {
    mutate({ ...donnees, telephone: donnees.telephone || undefined }, { onSuccess: () => reset() })
  }

  // Envoie le contenu du formulaire (meme incomplet) sur WhatsApp.
  const onEnvoyerWhatsapp = () => {
    const { nom, sujet, message } = getValues()
    const texte = ['Bonjour Lendly,', sujet ? `Sujet : ${sujet}` : null, message || null, nom ? `— ${nom}` : null]
      .filter(Boolean)
      .join('\n\n')
    const lien = lienWhatsapp(texte)

    if (lien) {
      window.open(lien, '_blank', 'noopener,noreferrer')
    }
  }

  const whatsappDisponible = lienWhatsapp() !== null

  return (
    <>
      <EnTetePage
        surtitre="Contact"
        titre={
          <>
            Une question ? <span className="text-accent">Écrivez-nous</span>
          </>
        }
        description="Par e-mail via le formulaire, ou directement sur WhatsApp : notre équipe vous répond rapidement."
      />

      <section className={`${CONTENEUR} grid gap-10 py-16 sm:py-20 lg:grid-cols-[1.5fr_1fr] lg:gap-14`}>
        {/* Formulaire */}
        <div className="rounded-[2rem] border border-border bg-bg p-6 shadow-soft sm:p-10">
          {isSuccess ? (
            <div className="flex flex-col items-center py-10 text-center">
              <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-mint text-mint-ink">
                <CheckCircle2 size={32} aria-hidden="true" />
              </span>
              <h2 className="mt-6 text-3xl font-bold">Message envoyé !</h2>
              <p className="mt-2 max-w-md text-text-muted">
                Merci, nous avons bien reçu votre message et vous répondrons rapidement par e-mail.
              </p>
              <button
                type="button"
                onClick={reinitialiserEnvoi}
                className="mt-8 inline-flex min-h-12 items-center rounded-full border-2 border-primary px-6 font-bold text-primary transition hover:bg-navy hover:text-white"
              >
                Envoyer un autre message
              </button>
            </div>
          ) : (
            <>
              <h2 className="text-3xl font-bold">Envoyez-nous un message</h2>
              <p className="mt-2 mb-8 text-text-muted">Tous les champs sont obligatoires, sauf mention contraire.</p>

              <form onSubmit={handleSubmit(onEnvoyer)} noValidate className="grid gap-5">
                <FormError message={error ? extraireMessageErreur(error) : null} />

                <div className="grid gap-5 sm:grid-cols-2">
                  <Champ id="contact-nom" label="Nom complet" erreur={errors.nom?.message}>
                    <input
                      id="contact-nom"
                      autoComplete="name"
                      className={`${classeChamp} min-h-12`}
                      {...register('nom')}
                    />
                  </Champ>
                  <Champ id="contact-email" label="E-mail" erreur={errors.email?.message}>
                    <input
                      id="contact-email"
                      type="email"
                      autoComplete="email"
                      className={`${classeChamp} min-h-12`}
                      {...register('email')}
                    />
                  </Champ>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <Champ id="contact-telephone" label="Téléphone" optionnel erreur={errors.telephone?.message}>
                    <input
                      id="contact-telephone"
                      type="tel"
                      autoComplete="tel"
                      className={`${classeChamp} min-h-12`}
                      {...register('telephone')}
                    />
                  </Champ>
                  <Champ id="contact-sujet" label="Sujet" erreur={errors.sujet?.message}>
                    <input id="contact-sujet" className={`${classeChamp} min-h-12`} {...register('sujet')} />
                  </Champ>
                </div>

                <Champ id="contact-message" label="Message" erreur={errors.message?.message}>
                  <textarea
                    id="contact-message"
                    rows={6}
                    className={`${classeChamp} resize-y py-3`}
                    {...register('message')}
                  />
                </Champ>

                <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                  <button
                    type="submit"
                    disabled={isPending}
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-cta px-7 font-bold text-white transition hover:bg-cta-hover disabled:opacity-60"
                  >
                    <Send size={18} aria-hidden="true" />
                    {isPending ? 'Envoi…' : 'Envoyer par e-mail'}
                  </button>
                  <button
                    type="button"
                    onClick={onEnvoyerWhatsapp}
                    disabled={!whatsappDisponible}
                    title={whatsappDisponible ? undefined : 'Numéro WhatsApp bientôt disponible'}
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-whatsapp px-7 font-bold text-whatsapp transition hover:bg-whatsapp hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <MessageCircle size={18} aria-hidden="true" />
                    Envoyer sur WhatsApp
                  </button>
                </div>
              </form>
            </>
          )}
        </div>

        {/* Coordonnees */}
        <aside className="flex flex-col gap-4">
          <div className="relative isolate overflow-hidden rounded-[2rem] bg-navy p-8">
            <div
              aria-hidden="true"
              className="absolute -top-16 -right-16 -z-10 h-56 w-56 rounded-full bg-accent/25 blur-3xl"
            />
            <h2 className="text-2xl font-bold text-white">Nos coordonnées</h2>
            <ul className="mt-6 space-y-5">
              <li>
                <a
                  href={lienWhatsapp() ?? undefined}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-4 text-white no-underline"
                >
                  <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-accent">
                    <MessageCircle size={22} aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-sm text-white/60">WhatsApp</span>
                    <span className="font-semibold">{WHATSAPP_CONTACT}</span>
                  </span>
                </a>
              </li>
              <li>
                <a href={lienTelephone(TELEPHONE_CONTACT)} className="flex items-center gap-4 text-white no-underline">
                  <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-accent">
                    <Phone size={22} aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-sm text-white/60">Téléphone</span>
                    <span className="font-semibold">{TELEPHONE_CONTACT}</span>
                  </span>
                </a>
              </li>
              <li>
                <a href={`mailto:${EMAIL_CONTACT}`} className="flex items-center gap-4 text-white no-underline">
                  <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-accent">
                    <Mail size={22} aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-sm text-white/60">E-mail</span>
                    <span className="font-semibold">{EMAIL_CONTACT}</span>
                  </span>
                </a>
              </li>
            </ul>
          </div>

          <div className="rounded-[2rem] border border-border bg-surface p-8">
            <h2 className="text-2xl font-bold">Suivez-nous</h2>
            <p className="mt-1 text-sm text-text-muted">Actualités, conseils et nouveautés de la communauté.</p>
            <ul className="mt-5 flex flex-col gap-2">
              {reseaux.map((reseau) => (
                <li key={reseau.nom}>
                  <a
                    href={reseau.lien}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-12 items-center gap-3 rounded-2xl bg-bg px-4 font-semibold text-ink no-underline transition hover:shadow-soft"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      width="20"
                      height="20"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      className="text-primary"
                    >
                      {reseau.chemin}
                    </svg>
                    {reseau.nom}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </section>
    </>
  )
}
