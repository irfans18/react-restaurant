import { useQuery } from '@tanstack/react-query'
import { apiClient } from '@services/api/axios'
import type { ApiResponse, RestaurantDetail, Restaurant, MenuItem, Pagination } from '@models'

export type MenuWithRestaurant = {
  menu: MenuItem
  restaurant: Restaurant
}

/**
 * Custom hook to fetch all restaurants first, then fetch menus for each restaurant
 * Maps menus with their restaurants to create searchable data
 * Uses TanStack Query for caching and state management
 */
export const useRestaurantMenusForSearch = () => {
  // First, fetch all restaurants
  const { data: restaurantsData, isLoading: isLoadingRestaurants } = useQuery({
    queryKey: ['all-restaurants-for-search'],
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<{ restaurants: Restaurant[]; pagination: Pagination }>>(
        '/api/resto',
        {
          params: { limit: 50 }, // Max limit 50
        },
      )
      return data.data.restaurants
    },
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  })

  // Then, fetch menus for all restaurants
  const { data: menusWithRestaurants, isLoading: isLoadingMenus } = useQuery<MenuWithRestaurant[]>({
    queryKey: ['all-menus-with-restaurants', restaurantsData?.map((r: Restaurant) => r.id).sort().join(',')],
    queryFn: async () => {
      if (!restaurantsData || restaurantsData.length === 0) {
        return []
      }

      const allMenusWithRestaurants: MenuWithRestaurant[] = []
      const restaurantIds = restaurantsData.map((r: Restaurant) => r.id)

      // Fetch menus for all restaurants in parallel
      const promises = restaurantIds.map(async (restaurantId: number) => {
        try {
          const { data: response } = await apiClient.get<ApiResponse<RestaurantDetail>>(`/api/resto/${restaurantId}`, {
            params: { limitMenu: 50 }, // Fetch up to 50 menus per restaurant
          })
          if (response.data?.menus && response.data.menus.length > 0) {
            const restaurant = restaurantsData.find((r: Restaurant) => r.id === restaurantId)
            if (restaurant) {
              // Map each menu with its restaurant
              response.data.menus.forEach((menu: MenuItem) => {
                allMenusWithRestaurants.push({
                  menu,
                  restaurant,
                })
              })
            }
          }
        } catch (error) {
          // Silently fail for individual restaurants to not block the entire search index
          console.error(`Failed to fetch menus for restaurant ${restaurantId}:`, error)
        }
      })

      await Promise.all(promises)
      return allMenusWithRestaurants
    },
    enabled: Boolean(restaurantsData && restaurantsData.length > 0),
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
    gcTime: 10 * 60 * 1000, // Keep in cache for 10 minutes
  })

  return {
    restaurants: restaurantsData ?? [],
    menusWithRestaurants: menusWithRestaurants ?? [],
    isLoading: isLoadingRestaurants || isLoadingMenus,
  }
}

