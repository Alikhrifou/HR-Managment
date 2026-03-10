import api from './axios'

export interface PublicHoliday {
  id: number
  name: string
  date: string
  year: number
}

export const publicHolidayApi = {
  getByYear: (year?: number) =>
    api.get<PublicHoliday[]>('/api/public-holidays', { params: year ? { year } : {} }),
  create: (data: { name: string; date: string }) =>
    api.post<PublicHoliday>('/api/public-holidays', data),
  delete: (id: number) => api.delete(`/api/public-holidays/${id}`),
}
