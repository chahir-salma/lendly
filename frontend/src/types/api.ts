export interface ReponseDonnees<T> {
  data: T
}

export interface ErreurApi {
  message: string
  errors?: Record<string, string[]>
}
