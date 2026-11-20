import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

interface SectionAppelActionProps {
  /** Fond de la section autour de la carte navy, pour alterner avec la section precedente. */
  fond?: 'surface' | 'blanc'
}

export function SectionAppelAction({ fond = 'surface' }: SectionAppelActionProps) {
  return (
    <section
      aria-labelledby="cta-titre"
      className={`${fond === 'surface' ? 'bg-surface' : 'bg-bg'} px-4 py-20 sm:px-6 sm:py-24 lg:px-10`}
    >
      <div className="relative isolate mx-auto max-w-screen-2xl overflow-hidden rounded-[2.5rem] bg-navy px-6 py-16 text-center sm:px-12 sm:py-20">
        <div
          aria-hidden="true"
          className="absolute -top-32 left-1/2 -z-10 h-80 w-[36rem] -translate-x-1/2 rounded-full bg-accent/30 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10"
          style={{
            backgroundImage: 'radial-gradient(rgba(255,255,255,0.08) 1px, transparent 1px)',
            backgroundSize: '22px 22px',
            maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 75%)',
          }}
        />
        <h2 id="cta-titre" className="mx-auto max-w-2xl text-4xl leading-tight font-bold text-white sm:text-5xl">
          Votre prochain objet est peut-être chez votre voisin
        </h2>
        <p className="mx-auto mt-5 max-w-lg text-lg text-white/75">
          Publiez votre premier objet en quelques minutes, ou trouvez ce qu’il vous faut autour de vous.
        </p>
        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            to="/annonces/creer"
            className="group inline-flex min-h-12 items-center gap-2 rounded-full bg-cta px-8 font-bold text-white no-underline transition hover:bg-cta-hover"
          >
            Je prête
            <ArrowRight size={18} className="transition group-hover:translate-x-1" aria-hidden="true" />
          </Link>
          <Link
            to="/annonces"
            className="inline-flex min-h-12 items-center rounded-full bg-white px-8 font-bold text-navy no-underline transition hover:bg-white/90"
          >
            J’emprunte
          </Link>
        </div>
      </div>
    </section>
  )
}
