import { Link } from 'react-router-dom'
import type { Restaurant } from '@models'
import { Card, CardContent } from '@components/ui/card'
import { Star } from 'lucide-react'

type RestaurantCardProps = {
  restaurant: Restaurant
}

export const RestaurantCard = ({ restaurant }: RestaurantCardProps) => {
  const initials = restaurant.name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  return (
    <Link to={`/restaurant/${restaurant.id}`}>
      <Card className="h-full transition-all hover:shadow-lg">
        <CardContent className="flex items-center gap-4 p-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-primary-100">
            {restaurant.logo ? (
              <img src={restaurant.logo} alt={restaurant.name} className="h-full w-full object-cover" />
            ) : (
              <span className="text-lg font-bold text-white">{initials}</span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <h3 className="truncate font-bold text-neutral-900">{restaurant.name}</h3>
              <div className="flex shrink-0 items-center gap-1">
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                <span className="text-sm font-semibold text-neutral-900">
                  {restaurant.star?.toFixed(1) ?? '4.9'}
                </span>
              </div>
            </div>
            <p className="mt-1 text-sm text-neutral-500">
              {restaurant.place}
              {restaurant.distance ? ` · ${restaurant.distance} km` : ''}
            </p>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
