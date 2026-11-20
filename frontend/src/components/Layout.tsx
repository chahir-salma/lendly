import type { ReactNode } from 'react'
import { CONTENEUR } from '../lib/miseEnPage'

interface LayoutProps {
  children: ReactNode
  wide?: boolean
}

export function Layout({ children, wide }: LayoutProps) {
  return <div className={wide ? `${CONTENEUR} py-12` : 'mx-auto w-full max-w-md px-4 py-12'}>{children}</div>
}
