import { useEffect, useState } from 'react'

/** Heure courante, rafraichie a intervalle regulier (comptes a rebours). */
export function useMaintenant(intervalleMs = 30_000): number {
  const [maintenant, setMaintenant] = useState(() => Date.now())

  useEffect(() => {
    const minuterie = window.setInterval(() => setMaintenant(Date.now()), intervalleMs)

    return () => window.clearInterval(minuterie)
  }, [intervalleMs])

  return maintenant
}
