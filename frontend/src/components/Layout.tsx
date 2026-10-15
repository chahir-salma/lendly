import type { ReactNode } from 'react'

interface LayoutProps {
  children: ReactNode
  wide?: boolean
}

export function Layout({ children, wide }: LayoutProps) {
  return <div className={`mx-auto w-full px-4 py-12 ${wide ? 'max-w-6xl' : 'max-w-md'}`}>{children}</div>
}
