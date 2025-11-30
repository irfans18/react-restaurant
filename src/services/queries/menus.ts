import { useQuery } from '@tanstack/react-query'
import { apiClient } from '@services/api/axios'
import type { ApiResponse, MenuItem } from '@models'

export type MenuQueryParams = {
  limitMenu?: number
}

const fetchMenus = async (restaurantId: string, params?: MenuQueryParams) => {
  const { data } = await apiClient.get<ApiResponse<{ menus: MenuItem[] }>>(
    `/api/resto/${restaurantId}`,
    { params },
  )
  return data.data.menus ?? []
}

export const useMenusQuery = (restaurantId?: string, params?: MenuQueryParams) => {
  return useQuery<MenuItem[]>({
    queryKey: ['restaurant', restaurantId, 'menus', params],
    queryFn: () => fetchMenus(restaurantId!, params),
    enabled: Boolean(restaurantId),
  })
}
