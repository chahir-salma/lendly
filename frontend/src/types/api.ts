export interface ReponseDonnees<T> {
  data: T
}

export interface MetaPagination {
  current_page: number
  last_page: number
  per_page: number
  total: number
  from: number | null
  to: number | null
}

export interface ReponsePaginee<T> {
  data: T[]
  links: {
    first: string | null
    last: string | null
    prev: string | null
    next: string | null
  }
  meta: MetaPagination
}

export interface ErreurApi {
  message: string
  errors?: Record<string, string[]>
}
