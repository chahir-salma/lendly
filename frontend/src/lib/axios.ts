import axios, { type InternalAxiosRequestConfig } from 'axios'

type RequeteAvecRetry = InternalAxiosRequestConfig & { _csrfRetried?: boolean }

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
  // Depuis axios 1.6+, withCredentials ne suffit plus a lui seul : sans
  // withXSRFToken, axios ne relit le cookie XSRF-TOKEN que pour les
  // requetes same-origin. Le front (5173) et l'API (8000) etant deux
  // origines differentes, il faut l'activer explicitement.
  withXSRFToken: true,
  xsrfCookieName: 'XSRF-TOKEN',
  xsrfHeaderName: 'X-XSRF-TOKEN',
  headers: {
    Accept: 'application/json',
  },
})

export async function obtenirCookieCsrf(): Promise<void> {
  await api.get('/sanctum/csrf-cookie')
}

// Le token CSRF (cookie XSRF-TOKEN) expire avec la session : si une requete
// echoue en 419, on redemande un cookie frais et on rejoue la requete une
// seule fois (evite une boucle infinie en cas d'echec persistant).
api.interceptors.response.use(
  (reponse) => reponse,
  async (erreur) => {
    const requete = erreur.config as RequeteAvecRetry | undefined

    if (erreur.response?.status === 419 && requete && !requete._csrfRetried) {
      requete._csrfRetried = true
      await obtenirCookieCsrf()

      return api(requete)
    }

    return Promise.reject(erreur)
  },
)
