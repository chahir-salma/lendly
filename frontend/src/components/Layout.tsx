import type { ReactNode } from 'react'

interface LayoutProps {
  children: ReactNode
  wide?: boolean
}

export function Layout({ children, wide }: LayoutProps) {
  const classes = ['page', wide && 'page-large'].filter(Boolean).join(' ')

  return <div className={classes}>{children}</div>
}
