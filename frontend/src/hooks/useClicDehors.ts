import { useEffect } from 'react'
import type { RefObject } from 'react'

/**
 * Appelle `onFermer` lors d'un clic en dehors de l'element reference ou
 * d'un appui sur Echap (menus deroulants, menu mobile).
 */
export function useClicDehors(ref: RefObject<HTMLElement | null>, onFermer: () => void) {
  useEffect(() => {
    function onClic(evenement: MouseEvent) {
      if (ref.current && !ref.current.contains(evenement.target as Node)) {
        onFermer()
      }
    }

    function onTouche(evenement: KeyboardEvent) {
      if (evenement.key === 'Escape') {
        onFermer()
      }
    }

    document.addEventListener('mousedown', onClic)
    document.addEventListener('keydown', onTouche)

    return () => {
      document.removeEventListener('mousedown', onClic)
      document.removeEventListener('keydown', onTouche)
    }
  }, [ref, onFermer])
}
