import { api, obtenirCookieCsrf } from '../lib/axios'
import type { MessageContactPayload } from '../types/contact'

export async function envoyerMessageContact(payload: MessageContactPayload): Promise<void> {
  await obtenirCookieCsrf()
  await api.post('/api/v1/contact', payload)
}
