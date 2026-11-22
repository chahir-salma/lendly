import { MessageCircle } from 'lucide-react'
import { useParams } from 'react-router-dom'
import { CONTENEUR } from '../../../lib/miseEnPage'
import { FilConversation } from '../components/FilConversation'
import { ListeConversations } from '../components/ListeConversations'

/**
 * Messagerie : liste des conversations et fil ouvert cote a cote sur
 * ordinateur ; sur mobile, la liste puis le fil sur un second ecran.
 */
export function Messagerie() {
  const { id } = useParams<{ id: string }>()
  const idConversation = id ? Number(id) : null

  return (
    <div className={`${CONTENEUR} py-6`}>
      <h1 className={`mb-4 text-3xl font-bold ${idConversation ? 'hidden lg:block' : ''}`}>Messages</h1>
      <div className="grid h-[calc(100svh-8rem)] min-h-[28rem] grid-cols-[minmax(0,1fr)] overflow-hidden rounded-3xl border border-border bg-bg shadow-soft lg:h-[calc(100svh-11rem)] lg:grid-cols-[360px_minmax(0,1fr)]">
        <aside
          aria-label="Conversations"
          className={`min-h-0 overflow-y-auto border-border lg:block lg:border-r ${idConversation ? 'hidden' : 'block'}`}
        >
          <ListeConversations idActive={idConversation} />
        </aside>

        <section className={`min-h-0 min-w-0 ${idConversation ? 'block' : 'hidden lg:block'}`}>
          {idConversation ? (
            <FilConversation key={idConversation} idConversation={idConversation} />
          ) : (
            <div className="flex h-full flex-col items-center justify-center p-8 text-center text-text-muted">
              <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary-light text-primary">
                <MessageCircle size={28} aria-hidden="true" />
              </span>
              <p className="mt-4 font-semibold">Choisissez une conversation pour l’afficher.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
