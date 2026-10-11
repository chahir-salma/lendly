import { useQuery } from '@tanstack/react-query'
import { obtenirCategories } from '../../../api/categorieApi'

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: obtenirCategories,
  })
}
