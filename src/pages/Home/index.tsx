import { useMemo, useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { Input } from '@components/ui/input'
import { Button } from '@components/ui/button'
import { CategoryFilter } from '@components/common/category-filter'
import { RestaurantCard } from '@components/common/restaurant-card'
import { Pagination } from '@components/common/pagination'
import { LoadingSkeleton } from '@components/common/loading-skeleton'
import { EmptyState } from '@components/common/empty-state'
import { SearchSuggestions } from '@components/common/search-suggestions'
import { useFilters } from '@context/filter-context'
import { useRecommendedRestaurantsQuery, useRestaurantsQuery } from '@services/queries/restaurants'
import { useRestaurantMenusForSearch } from '@services/queries/search'
import { useAuth } from '@context/auth-context'
import { Search } from 'lucide-react'
import burger from '/assets/burger-hero.png'
import type { Restaurant, MenuItem } from '@models'

type SearchSuggestion = {
  type: 'restaurant' | 'menu'
  restaurant: Restaurant
  menu?: MenuItem
  text: string
}

const HomePage = () => {
  const [page, setPage] = useState(1)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState(-1)
  const searchInputRef = useRef<HTMLDivElement>(null)
  const filters = useFilters()
  const { user } = useAuth()
  const limit = 50 // Fetch more data for client-side filtering

  // Fetch restaurants
  const { data, isLoading } = useRestaurantsQuery({
    page: 1, // Always fetch first page for client-side filtering
    limit,
    rating: filters.rating ?? undefined,
    priceMin: filters.priceRange[0],
    priceMax: filters.priceRange[1],
    // Remove location/search from API call - filter client-side instead
  })

  // Fetch recommended restaurants
  const { data: recommended } = useRecommendedRestaurantsQuery()

  // Fetch all restaurants and their menus for search index
  const { restaurants: allRestaurants, menusWithRestaurants } = useRestaurantMenusForSearch()

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchInputRef.current && !searchInputRef.current.contains(event.target as Node)) {
        setShowSuggestions(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Build search suggestions from mapped menu and restaurant data
  const searchSuggestions = useMemo(() => {
    const query = searchQuery.toLowerCase().trim()
    if (!query || query.length < 2) {
      return []
    }

    const suggestions: SearchSuggestion[] = []
    const maxSuggestions = 8

    // Search restaurants from all restaurants
    for (const restaurant of allRestaurants) {
      if (suggestions.length >= maxSuggestions) break
      const nameMatch = restaurant.name.toLowerCase().includes(query)
      if (nameMatch) {
        suggestions.push({
          type: 'restaurant',
          restaurant,
          text: restaurant.name,
        })
      }
    }

    // Search menus from mapped menu-restaurant data
    for (const { menu, restaurant } of menusWithRestaurants) {
      if (suggestions.length >= maxSuggestions) break
      const menuMatch = menu.foodName.toLowerCase().includes(query)
      if (menuMatch) {
        // Check if this menu suggestion already exists
        const exists = suggestions.some(
          (s) => s.type === 'menu' && s.menu?.id === menu.id && s.restaurant.id === restaurant.id,
        )
        if (!exists) {
          suggestions.push({
            type: 'menu',
            restaurant,
            menu,
            text: menu.foodName,
          })
        }
      }
    }

    return suggestions.slice(0, maxSuggestions)
  }, [allRestaurants, menusWithRestaurants, searchQuery])

  // Client-side filtering using mapped menu-restaurant data
  const filteredRestaurants = useMemo(() => {
    const allRestaurants = data?.restaurants ?? []
    const query = searchQuery.toLowerCase().trim()

    if (!query) {
      return allRestaurants
    }

    // Create a set of restaurant IDs that have matching menus
    const matchingRestaurantIds = new Set<number>()
    menusWithRestaurants.forEach(({ menu, restaurant }) => {
      if (menu.foodName.toLowerCase().includes(query)) {
        matchingRestaurantIds.add(restaurant.id)
      }
    })

    return allRestaurants.filter((restaurant) => {
      const nameMatch = restaurant.name.toLowerCase().includes(query)
      const placeMatch = restaurant.place?.toLowerCase().includes(query) ?? false
      const menuMatch = matchingRestaurantIds.has(restaurant.id)

      return nameMatch || placeMatch || menuMatch
    })
  }, [data?.restaurants, menusWithRestaurants, searchQuery])

  // Pagination for filtered results
  const restaurantsPerPage = 9
  const totalFilteredPages = Math.ceil(filteredRestaurants.length / restaurantsPerPage)
  const paginatedRestaurants = useMemo(() => {
    const startIndex = (page - 1) * restaurantsPerPage
    const endIndex = startIndex + restaurantsPerPage
    return filteredRestaurants.slice(startIndex, endIndex)
  }, [filteredRestaurants, page, restaurantsPerPage])

  // Reset to page 1 when search query changes
  const handleSearchChange = (value: string) => {
    setSearchQuery(value)
    setPage(1)
    setShowSuggestions(value.length > 0)
    setSelectedSuggestionIndex(-1)
  }

  const handleSuggestionSelect = (suggestion?: SearchSuggestion) => {
    if (suggestion) {
      // Navigate to restaurant detail page
      window.location.href = `/restaurant/${suggestion.restaurant.id}`
    }
    setShowSuggestions(false)
    setSearchQuery('')
    setSelectedSuggestionIndex(-1)
  }

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showSuggestions || searchSuggestions.length === 0) return

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelectedSuggestionIndex((prev) =>
        prev < searchSuggestions.length - 1 ? prev + 1 : searchSuggestions.length - 1,
      )
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedSuggestionIndex((prev) => (prev > 0 ? prev - 1 : 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (selectedSuggestionIndex >= 0 && selectedSuggestionIndex < searchSuggestions.length) {
        handleSuggestionSelect(searchSuggestions[selectedSuggestionIndex])
      }
    } else if (e.key === 'Escape') {
      setShowSuggestions(false)
      setSelectedSuggestionIndex(-1)
    }
  }

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <section className="relative -mx-4 -mt-8 h-screen overflow-hidden">
        <div className="absolute inset-0">
          <img src={burger} alt="Delicious food" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-neutral-900/0 to-neutral-900/80" />
        </div>
        <div className="relative z-10 flex h-full flex-col items-center justify-center gap-6 px-4 text-center text-white">
          <h1 className="text-display-2xl font-bold md:text-display-3xl">Explore Culinary Experiences</h1>
          <p className="text-lg text-neutral-200 md:text-xl">
            Search and refine your choice to discover the perfect restaurant
          </p>
          <div className="w-full max-w-2xl">
            <div className="relative" ref={searchInputRef}>
              <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-400 z-10" />
              <Input
                type="text"
                placeholder="Search restaurants, food and drink"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                onFocus={() => setShowSuggestions(searchQuery.length > 0)}
                onKeyDown={handleKeyDown}
                className="h-14 rounded-full border-0 bg-white/95 pl-12 pr-4 text-neutral-900 placeholder:text-neutral-400"
              />
              {showSuggestions && searchSuggestions.length > 0 && (
                <SearchSuggestions
                  suggestions={searchSuggestions}
                  selectedIndex={selectedSuggestionIndex}
                  onSelect={handleSuggestionSelect}
                />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Content Section with Padding */}
      <div className="space-y-8 px-4 md:px-10 lg:px-[120px]">

      {/* Category Filters */}
      <section>
        <CategoryFilter selectedCategory={selectedCategory} onCategoryChange={setSelectedCategory} />
      </section>

      {/* Recommended Section */}
      {user && (
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-display-md font-bold text-neutral-900">Recommended</h2>
            <Link to="/category" className="text-primary-100 hover:underline">
              See All
            </Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {recommended?.slice(0, 9).map((restaurant) => (
              <RestaurantCard key={restaurant.id} restaurant={restaurant} />
            )) || <LoadingSkeleton rows={3} />}
          </div>
          {recommended && recommended.length > 9 && (
            <div className="flex justify-center">
              <Button variant="outline" className="rounded-full">
                Show More
              </Button>
            </div>
          )}
        </section>
      )}

      {/* All Restaurants Section */}
      <section className="space-y-6">
        <h2 className="text-display-md font-bold text-neutral-900">All Restaurants</h2>
        {isLoading ? (
          <LoadingSkeleton rows={6} />
        ) : paginatedRestaurants.length === 0 ? (
          <EmptyState title="No restaurants" description="Try adjusting filters or search term." />
        ) : (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {paginatedRestaurants.map((restaurant) => (
                <RestaurantCard key={restaurant.id} restaurant={restaurant} />
              ))}
            </div>
            {totalFilteredPages > 1 && (
              <Pagination page={page} totalPages={totalFilteredPages} onChange={setPage} />
            )}
          </>
        )}
      </section>
      </div>
    </div>
  )
}

export default HomePage
