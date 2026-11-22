import { CalendarCheck, CreditCard, Hand, ShieldCheck, UserRound } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export interface QuestionFaq {
  id: string
  question: string
  reponse: string
}

export interface ThemeFaq {
  id: string
  titre: string
  icone: LucideIcon
  questions: QuestionFaq[]
}

/**
 * Questions frequentes, rangees par theme. Seules les regles deja decidees
 * y figurent (rien sur le prestataire de paiement, pas encore choisi).
 */
export const themesFaq: ThemeFaq[] = [
  {
    id: 'reserver',
    titre: 'Réserver',
    icone: CalendarCheck,
    questions: [
      {
        id: 'fonctionnement',
        question: 'Comment fonctionne Lendly ?',
        reponse:
          'Vous mettez un objet en location en fixant son prix par jour, ou vous recherchez un objet disponible près de vous. Le propriétaire reçoit votre demande et a 24 h pour y répondre. Tout se passe sur la plateforme : réservation, messagerie et paiement.',
      },
      {
        id: 'delai-reponse',
        question: 'Combien de temps le propriétaire a-t-il pour répondre ?',
        reponse:
          'Le propriétaire a 24 h pour accepter ou refuser votre demande. Sans réponse dans ce délai, la demande expire : ce n’est pas un refus, et vous pouvez en refaire une.',
      },
      {
        id: 'annuler',
        question: 'Puis-je annuler une réservation ?',
        reponse:
          'Tant que le propriétaire n’a pas accepté, l’annulation est gratuite. Après acceptation, si vous annulez plus de 24 h avant le jour de remise, vous êtes remboursé automatiquement ; à moins de 24 h, la réservation est confiée à notre équipe, qui traite la situation avec vous.',
      },
      {
        id: 'probleme',
        question: 'Que faire en cas de problème avec une réservation ?',
        reponse:
          'Vous pouvez ouvrir un litige directement depuis votre réservation. Notre équipe le prend en charge et vous accompagne jusqu’à la résolution.',
      },
    ],
  },
  {
    id: 'preter',
    titre: 'Prêter',
    icone: Hand,
    questions: [
      {
        id: 'prix',
        question: 'Qui fixe le prix de la location ?',
        reponse:
          'Vous, le propriétaire. Chaque annonce a un prix par jour, obligatoire : sur Lendly, toutes les mises à disposition sont des locations payantes.',
      },
      {
        id: 'moderation',
        question: 'Mon annonce est-elle publiée tout de suite ?',
        reponse:
          'Chaque annonce est vérifiée par notre équipe avant d’être visible. Une annonce modifiée, y compris ses photos, repasse par cette vérification.',
      },
      {
        id: 'refuser',
        question: 'Suis-je obligé d’accepter toutes les demandes ?',
        reponse:
          'Non. Vous acceptez ou refusez chaque demande, et vous pouvez échanger avec l’emprunteur par la messagerie avant de répondre.',
      },
    ],
  },
  {
    id: 'paiement',
    titre: 'Paiement',
    icone: CreditCard,
    questions: [
      {
        id: 'quand-payer',
        question: 'Quand dois-je payer ?',
        reponse:
          'Rien n’est à payer au moment de la demande. Le paiement intervient une fois la demande acceptée par le propriétaire.',
      },
      {
        id: 'securite-paiement',
        question: 'Les paiements sont-ils sécurisés ?',
        reponse:
          'Oui. Les paiements en ligne passent par un prestataire de paiement sécurisé. Lendly ne stocke jamais vos informations bancaires.',
      },
      {
        id: 'commission',
        question: 'Lendly prend-il une commission ?',
        reponse:
          'Oui, une commission est prélevée sur le propriétaire : elle est déduite de son versement, et l’emprunteur paie le prix affiché. Les 10 premières réservations de chaque propriétaire sont sans commission.',
      },
    ],
  },
  {
    id: 'securite',
    titre: 'Sécurité',
    icone: ShieldCheck,
    questions: [
      {
        id: 'verification',
        question: 'Comment est vérifiée l’identité des membres ?',
        reponse:
          'Chaque membre envoie sa CIN et un selfie, qui sont contrôlés par notre équipe. S’il manque une pièce ou qu’elle est illisible, nous vous indiquons quoi renvoyer.',
      },
      {
        id: 'verification-obligatoire',
        question: 'Pourquoi dois-je vérifier mon identité ?',
        reponse:
          'Pour que chacun sache à qui il prête ou de qui il emprunte : la vérification est obligatoire pour prêter comme pour emprunter.',
      },
      {
        id: 'documents',
        question: 'Mes documents d’identité sont-ils visibles ?',
        reponse:
          'Non. Vos documents restent privés : ils ne sont jamais publiés et seule notre équipe peut les consulter pour la vérification.',
      },
      {
        id: 'adresse',
        question: 'Mon adresse est-elle visible sur l’annonce ?',
        reponse:
          'Non. Les visiteurs ne voient qu’une zone approximative. L’adresse exacte n’est communiquée qu’à l’emprunteur, une fois sa réservation acceptée.',
      },
    ],
  },
  {
    id: 'compte',
    titre: 'Compte',
    icone: UserRound,
    questions: [
      {
        id: 'preter-emprunter',
        question: 'Faut-il choisir entre prêter et emprunter ?',
        reponse:
          'Non. Un même compte permet de prêter et d’emprunter : il suffit de choisir « Je prête » ou « J’emprunte » selon votre besoin du moment.',
      },
      {
        id: 'professionnel',
        question: 'Je suis un professionnel : puis-je utiliser Lendly ?',
        reponse:
          'Oui. Choisissez un compte professionnel et indiquez votre secteur d’activité. Pour la vérification, un justificatif d’activité (ICE ou registre de commerce) vous est demandé en plus de la CIN et du selfie.',
      },
    ],
  },
]

/** Texte sans accents ni majuscules, pour la recherche. */
export function normaliser(texte: string): string {
  return texte.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
}
