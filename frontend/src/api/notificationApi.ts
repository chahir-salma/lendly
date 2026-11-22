import { api } from '../lib/axios'
import type { ReponseDonnees } from '../types/api'
import type { ListeNotifications, Notification } from '../types/notification'

export async function obtenirNotifications(): Promise<ListeNotifications> {
  const { data } = await api.get<ReponseDonnees<Notification[]> & { non_lues: number }>('/api/v1/notifications')

  return { notifications: data.data, nonLues: data.non_lues }
}

export async function obtenirNombreNonLues(): Promise<number> {
  const { data } = await api.get<{ non_lues: number }>('/api/v1/notifications/non-lues')

  return data.non_lues
}

export async function marquerNotificationLue(idNotification: number): Promise<Notification> {
  const { data } = await api.post<ReponseDonnees<Notification>>(`/api/v1/notifications/${idNotification}/lue`)

  return data.data
}

export async function marquerToutesLues(): Promise<void> {
  await api.post('/api/v1/notifications/tout-lire')
}
