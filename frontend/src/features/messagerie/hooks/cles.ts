/** Cles du cache des requetes de la messagerie (partagees avec le temps reel). */
export const CLE_CONVERSATIONS = ['conversations'] as const
export const CLE_MESSAGES_NON_LUS = ['messagerie', 'non-lus'] as const

export const cleConversation = (idConversation: number) => ['conversation', idConversation] as const
export const cleMessages = (idConversation: number) => ['messages', idConversation] as const
