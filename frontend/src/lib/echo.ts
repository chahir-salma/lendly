import Echo from 'laravel-echo'
import type { ConnectionStatus } from 'laravel-echo'
import Pusher from 'pusher-js'
import { api } from './axios'

/**
 * Connexion temps reel (Laravel Reverb, protocole Pusher). Les canaux prives
 * sont autorises par la session Sanctum du site, via le client axios
 * (cookies et jeton CSRF). Sans cle configuree, le temps reel est
 * desactive et le site se rabat sur un rafraichissement periodique.
 */
let instance: Echo<'reverb'> | null = null
/** Abonnes a l'etat de la connexion (l'instance peut etre creee apres eux). */
const abonnes = new Set<() => void>()
const prevenirAbonnes = () => abonnes.forEach((rappel) => rappel())

export function obtenirEcho(): Echo<'reverb'> | null {
  const cle = import.meta.env.VITE_REVERB_APP_KEY
  if (!cle) {
    return null
  }

  if (!instance) {
    const securise = import.meta.env.VITE_REVERB_SCHEME === 'https'
    const port = Number(import.meta.env.VITE_REVERB_PORT ?? (securise ? 443 : 80))

    instance = new Echo({
      broadcaster: 'reverb',
      key: cle,
      Pusher,
      wsHost: import.meta.env.VITE_REVERB_HOST,
      wsPort: port,
      wssPort: port,
      forceTLS: securise,
      enabledTransports: ['ws', 'wss'],
      channelAuthorization: {
        transport: 'ajax',
        endpoint: '/api/broadcasting/auth',
        customHandler: ({ socketId, channelName }, callback) => {
          api
            .post('/api/broadcasting/auth', { socket_id: socketId, channel_name: channelName })
            .then((reponse) => callback(null, reponse.data))
            .catch((erreur: Error) => callback(erreur, null))
        },
      },
    })
    instance.connector.onConnectionChange(prevenirAbonnes)
    prevenirAbonnes()
  }

  return instance
}

export function deconnecterEcho(): void {
  instance?.disconnect()
  instance = null
  prevenirAbonnes()
}

export function etatConnexion(): ConnectionStatus {
  return instance?.connectionStatus() ?? 'disconnected'
}

/** Abonnement aux changements d'etat de la connexion (retourne la desinscription). */
export function suivreConnexion(rappel: () => void): () => void {
  abonnes.add(rappel)

  return () => abonnes.delete(rappel)
}
