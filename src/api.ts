import axios from 'axios'
import type { AdminUser, LoginResponse, Page, Resident, Unit, UnitType } from './types'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1',
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('pms_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export function errorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: string; error?: string } | undefined
    if (data?.message) return data.message
    if (data?.error) return data.error
    if (error.response?.status === 401) return 'Your session has expired. Please sign in again.'
    if (error.response?.status === 403) return 'Access denied. Your account may not have permission for this action.'
    if (!error.response) return 'Cannot reach the backend. Check that the API is running and the URL is correct.'
    return `Request failed (${error.response.status}).`
  }
  return 'Something went wrong. Please try again.'
}

function persistLogin(data: LoginResponse, fallbackUsername: string) {
  const token = data.accessToken || data.token
  if (!token) throw new Error('Login response did not contain accessToken or token. Check the backend response format.')
  localStorage.setItem('pms_token', token)
  localStorage.setItem('pms_username', data.username || fallbackUsername)
  localStorage.setItem('pms_role', data.role === 'DEMO' ? 'DEMO' : 'ADMIN')
}

export const authApi = {
  login: async (username: string, password: string) => {
    const { data } = await api.post<LoginResponse>('/auth/login', { username, password })
    persistLogin(data, username)
    return data
  },
  demoLogin: async () => {
    const { data } = await api.post<LoginResponse>('/auth/demo')
    persistLogin(data, 'demo')
    return data
  },
  logout: () => {
    localStorage.removeItem('pms_token')
    localStorage.removeItem('pms_username')
    localStorage.removeItem('pms_role')
  },
}

type ListParams = { search?: string; page?: number; size?: number }
const params = (p: ListParams) => ({ search: p.search || '', page: p.page ?? 0, size: p.size ?? 10 })

export const usersApi = {
  list: async (p: ListParams) => (await api.get<Page<AdminUser>>('/users', { params: params(p) })).data,
  create: async (body: { firstName: string; lastName: string; username: string; password: string }) => (await api.post('/users', body)).data,
  update: async (id: number, body: Partial<{ firstName: string; lastName: string; username: string; password: string }>) => (await api.put(`/users/${id}`, body)).data,
  remove: async (id: number) => (await api.delete(`/users/${id}`)).data,
}
export const unitTypesApi = {
  list: async (p: ListParams) => (await api.get<Page<UnitType>>('/unit-types', { params: params(p) })).data,
  options: async () => (await api.get<UnitType[]>('/unit-types/options')).data,
  create: async (body: { name: string }) => (await api.post('/unit-types', body)).data,
  update: async (id: number, body: { name: string }) => (await api.put(`/unit-types/${id}`, body)).data,
  remove: async (id: number) => (await api.delete(`/unit-types/${id}`)).data,
}
export const unitsApi = {
  list: async (p: ListParams) => (await api.get<Page<Unit>>('/units', { params: params(p) })).data,
  create: async (body: { name: string; unitTypeId: number }) => (await api.post('/units', body)).data,
  update: async (id: number, body: { name: string; unitTypeId: number }) => (await api.put(`/units/${id}`, body)).data,
  remove: async (id: number) => (await api.delete(`/units/${id}`)).data,
  options: async (search: string) => (await api.get<Unit[]>('/units/options', { params: { search } })).data,
}
export const residentsApi = {
  list: async (p: ListParams) => (await api.get<Page<Resident>>('/residents', { params: params(p) })).data,
  create: async (body: Omit<Resident, 'id' | 'unitName'>) => (await api.post('/residents', body)).data,
  update: async (id: number, body: Partial<Omit<Resident, 'id' | 'unitName'>>) => (await api.put(`/residents/${id}`, body)).data,
  remove: async (id: number) => (await api.delete(`/residents/${id}`)).data,
}
export default api
