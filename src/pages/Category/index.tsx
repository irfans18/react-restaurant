import { useMemo, useState } from 'react'
import { useRestaurantsQuery } from '@services/queries/restaurants'
import { RestaurantCard } from '@components/common/restaurant-card'
import { LoadingSkeleton } from '@components/common/loading-skeleton'
import { EmptyState } from '@components/common/empty-state'
import { Input } from '@components/ui/input'
import { Star } from 'lucide-react'
import type { Restaurant } from '@models'

type DistanceOption = 'nearby' | '1' | '3' | '5'

const CategoryPage = () => {
  const [distance, setDistance] = useState<DistanceOption>('nearby')
  const [priceMin, setPriceMin] = useState<string>('')
  const [priceMax, setPriceMax] = useState<string>('')
  const [selectedRatings, setSelectedRatings] = useState<number[]>([])

  // Convert distance to range in km
  const range = useMemo(() => {
    if (distance === 'nearby') return undefined
    return Number(distance)
  }, [distance])

  // Convert price strings to numbers
  const priceMinNum = useMemo(() => {
    const value = priceMin.replace(/[^0-9]/g, '')
    return value ? Number(value) : undefined
  }, [priceMin])

  const priceMaxNum = useMemo(() => {
    const value = priceMax.replace(/[^0-9]/g, '')
    return value ? Number(value) : undefined
  }, [priceMax])

  // Get minimum rating from selected ratings
  const minRating = useMemo(() => {
    if (selectedRatings.length === 0) return undefined
    return Math.min(...selectedRatings)
  }, [selectedRatings])

  const { data, isLoading } = useRestaurantsQuery({
    range,
    priceMin: priceMinNum,
    priceMax: priceMaxNum,
    rating: minRating,
    limit: 50,
  })

  const handleRatingToggle = (rating: number) => {
    setSelectedRatings((prev) => {
      if (prev.includes(rating)) {
        return prev.filter((r) => r !== rating)
      }
      return [...prev, rating].sort((a, b) => b - a) // Sort descending
    })
  }

  // Format number with thousand separators (dots)
  const formatNumberWithSeparator = (value: string): string => {
    // Remove all non-numeric characters
    const numeric = value.replace(/[^0-9]/g, '')
    if (!numeric) return ''
    // Add thousand separators (dots)
    return numeric.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  }

  const handlePriceMinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Remove all non-numeric characters (including dots)
    const value = e.target.value.replace(/[^0-9]/g, '')
    setPriceMin(value)
  }

  const handlePriceMaxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Remove all non-numeric characters (including dots)
    const value = e.target.value.replace(/[^0-9]/g, '')
    setPriceMax(value)
  }

  const restaurants = data?.restaurants ?? []

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 pt-[120px] md:px-10 lg:px-[120px]">
      <h1 className="mb-6 text-3xl font-bold font-display">All Restaurant</h1>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
        {/* Left Column - Filters */}
        <div className="lg:col-span-1">
          <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-soft">
            <h2 className="mb-6 text-lg font-bold text-slate-900">FILTER</h2>

            {/* Distance Filter */}
            <div className="mb-6">
              <h3 className="mb-3 text-sm font-semibold text-slate-900">Distance</h3>
              <div className="space-y-2">
                {(['nearby', '1', '3', '5'] as DistanceOption[]).map((option) => (
                  <label
                    key={option}
                    className="flex cursor-pointer items-center gap-2 rounded-lg p-2 transition-colors hover:bg-slate-50"
                  >
                    <input
                      type="radio"
                      name="distance"
                      value={option}
                      checked={distance === option}
                      onChange={() => setDistance(option)}
                      className="h-4 w-4 border-slate-300 text-brand-500 focus:ring-brand-500"
                    />
                    <span className="text-sm text-slate-700">
                      {option === 'nearby' ? 'Nearby' : `Within ${option} km`}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Price Filter */}
            <div className="mb-6">
              <h3 className="mb-3 text-sm font-semibold text-slate-900">Price</h3>
              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-xs text-slate-600">Minimum Price</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-500">Rp</span>
                    <Input
                      type="text"
                      placeholder="0"
                      value={formatNumberWithSeparator(priceMin)}
                      onChange={handlePriceMinChange}
                      className="pl-10"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-600">Maximum Price</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-500">Rp</span>
                    <Input
                      type="text"
                      placeholder="0"
                      value={formatNumberWithSeparator(priceMax)}
                      onChange={handlePriceMaxChange}
                      className="pl-10"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Rating Filter */}
            <div>
              <h3 className="mb-3 text-sm font-semibold text-slate-900">Rating</h3>
              <div className="space-y-2">
                {[5, 4, 3, 2, 1].map((rating) => (
                  <label
                    key={rating}
                    className="flex cursor-pointer items-center gap-2 rounded-lg p-2 transition-colors hover:bg-slate-50"
                  >
                    <input
                      type="checkbox"
                      checked={selectedRatings.includes(rating)}
                      onChange={() => handleRatingToggle(rating)}
                      className="h-4 w-4 rounded border-slate-300 text-brand-500 focus:ring-brand-500"
                    />
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                      <span className="text-sm text-slate-700">{rating}</span>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - Restaurant List */}
        <div className="lg:col-span-3">
          {isLoading ? (
            <LoadingSkeleton rows={6} />
          ) : restaurants.length === 0 ? (
            <EmptyState title="No restaurants found" description="Try adjusting your filters." />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-2">
              {restaurants.map((restaurant) => (
                <RestaurantCard key={restaurant.id} restaurant={restaurant} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default CategoryPage

