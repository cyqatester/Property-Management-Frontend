export type Page<T> = {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
  first: boolean
  last: boolean
}

export type AdminUser = { id: number; firstName: string; lastName: string; username: string; role?: string }
export type UnitType = { id: number; name: string }
export type Unit = { id: number; name: string; unitTypeId: number; unitTypeName?: string; owner?: string }
export type Resident = {
  id: number; firstName: string; lastName: string; contactNo: string; email: string
  unitId?: number | null; unitName?: string
}
export type LoginResponse = { accessToken?: string; token?: string; username?: string; role?: string }
