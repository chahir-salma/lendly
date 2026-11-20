interface LogoProps {
  /** Hauteur de l'icone en pixels ; le mot-symbole s'aligne dessus. */
  size?: number
  /** Affiche le mot "lendly" a cote de l'icone (lockup complet). */
  showText?: boolean
  className?: string
}

/**
 * Logo Lendly construit en code (meme geometrie que
 * src/assets/brand/lendly-icon.svg). L'anneau et le texte suivent
 * currentColor (text-ink : navy en clair, blanc en sombre) ; le point
 * reste corail. Pour une version blanche sur fond navy : className="text-white".
 */
export function Logo({ size = 32, showText = true, className = 'text-ink' }: LogoProps) {
  return (
    <span className={`inline-flex shrink-0 items-center gap-2 ${className}`.trim()}>
      <svg viewBox="0 0 200 200" width={size} height={size} aria-hidden="true">
        <path
          d="M 144 48 A 68 68 0 1 1 88 33"
          fill="none"
          stroke="currentColor"
          strokeWidth="26"
          strokeLinecap="round"
        />
        <circle cx="120" cy="25" r="15" className="fill-coral" />
      </svg>
      {showText ? (
        <span className="font-display leading-none font-bold" style={{ fontSize: size * 0.9 }}>
          lendly
        </span>
      ) : (
        <span className="sr-only">Lendly</span>
      )}
    </span>
  )
}
