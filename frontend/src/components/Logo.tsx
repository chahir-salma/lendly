interface LogoProps {
  size?: number
}

export function Logo({ size = 32 }: LogoProps) {
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary"
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 24 24" fill="none" width={size * 0.55} height={size * 0.55} aria-hidden="true">
        <path
          d="M12 2L3 7V17L12 22L21 17V7L12 2Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path d="M3 7L12 12L21 7" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M12 12V22" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    </span>
  )
}
