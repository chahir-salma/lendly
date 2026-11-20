import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Footer } from './Footer'
import { Navbar } from './Navbar'

/**
 * React Router ne fait pas defiler vers l'ancre (#a-propos...) lors d'une
 * navigation cote client : on le fait ici, y compris en revenant sur
 * l'accueil depuis une autre page.
 */
function useDefilementVersAncre() {
  const { hash, pathname, key } = useLocation()

  useEffect(() => {
    if (!hash) {
      return
    }

    document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView({ behavior: 'smooth' })
  }, [hash, pathname, key])
}

export function RootLayout() {
  useDefilementVersAncre()

  return (
    <>
      <Navbar />
      <main style={{ flex: 1 }}>
        <Outlet />
      </main>
      <Footer />
    </>
  )
}
