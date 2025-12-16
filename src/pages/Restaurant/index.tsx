import { useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useRestaurantDetailQuery } from '@services/queries/restaurant-detail'
import { ProductCard } from '@components/common/product-card'
import { ReviewCard } from '@components/common/review-card'
import { LoadingSkeleton } from '@components/common/loading-skeleton'
import { EmptyState } from '@components/common/empty-state'
import { MobileCartSummary } from '@components/common/mobile-cart-summary'
import { Button } from '@components/ui/button'
import { Star, Share2 } from 'lucide-react'

const RestaurantPage = () => {
  const { id } = useParams<{ id: string }>()
  const [menuType, setMenuType] = useState<'all' | 'food' | 'drink'>('all')
  const { data, isLoading } = useRestaurantDetailQuery(id, { limitMenu: 50, limitReview: 6 })

  const menus = useMemo(() => {
    const list = data?.menus ?? []
    return list.filter((menu) => {
      if (menuType === 'all') return true
      if (menuType === 'food') {
        // Map main, side, dessert to food
        return menu.type === 'food' || menu.type === 'main' || menu.type === 'side' || menu.type === 'dessert'
      }
      if (menuType === 'drink') {
        return menu.type === 'drink'
      }
      return true
    })
  }, [data?.menus, menuType])

  const restaurantImages = data?.images ?? []
  const displayImages = restaurantImages.slice(0, 4)

  if (isLoading) {
    return (
      <div className="container px-4 py-8 pt-[120px] md:px-10 lg:px-[120px]">
        <LoadingSkeleton rows={8} />
      </div>
    )
  }

  if (!data) {
    return (
      <div className="container px-4 py-8 pt-[120px] md:px-10 lg:px-[120px]">
        <EmptyState title="Restaurant not found" description="We could not load this restaurant." />
      </div>
    )
  }

  return (
    <>
      <div className="container space-y-8 px-4 py-8 pt-[120px] pb-24 md:pb-8 md:px-10 lg:px-[120px]">
      {/* Image Gallery Section */}
      <section>
        {displayImages.length > 0 ? (
          <div className="grid grid-cols-2 gap-2" style={{ gridTemplateRows: '128px 64px' }}>
            {/* Left column: 1 large image (spans 2 rows) */}
            {displayImages[0] && (
              <img
                src={displayImages[0]}
                alt={`${data.name} image 1`}
                className="row-span-2 h-[192px] w-full rounded-lg object-cover"
              />
            )}
            {/* Right column: Top - 1 large image */}
            {displayImages[1] && (
              <img
                src={displayImages[1]}
                alt={`${data.name} image 2`}
                className="h-32 w-full rounded-lg object-cover"
              />
            )}
            {/* Right column: Bottom - 2 smaller square images in a nested grid */}
            <div className="grid grid-cols-2 gap-2">
              {displayImages[2] && (
                <img
                  src={displayImages[2]}
                  alt={`${data.name} image 3`}
                  className="h-16 w-full rounded-lg object-cover"
                />
              )}
              {displayImages[3] && (
                <img
                  src={displayImages[3]}
                  alt={`${data.name} image 4`}
                  className="h-16 w-full rounded-lg object-cover"
                />
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2" style={{ gridTemplateRows: '128px 64px' }}>
            <div className="row-span-2 h-[192px] w-full rounded-lg bg-neutral-200" />
            <div className="h-32 w-full rounded-lg bg-neutral-200" />
            <div className="grid grid-cols-2 gap-2">
              <div className="h-16 w-full rounded-lg bg-neutral-200" />
              <div className="h-16 w-full rounded-lg bg-neutral-200" />
            </div>
          </div>
        )}
      </section>

      {/* Restaurant Information Section */}
      <section>
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          {/* Left Side: Logo and Info */}
          <div className="flex items-start gap-6">
            {/* Logo */}
            <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full">
              {data.logo ? (
                <img src={data.logo} alt={data.name} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-primary-100 text-2xl font-bold text-white">
                  {data.name
                    .split(' ')
                    .map((word) => word[0])
                    .join('')
                    .toUpperCase()
                    .slice(0, 2)}
                </div>
              )}
            </div>

            {/* Restaurant Info */}
            <div className="flex-1">
              <h1 className="text-display-lg font-bold text-neutral-900">{data.name}</h1>
              <div className="mt-2 flex items-center gap-2">
                <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                <span className="font-semibold text-neutral-900">
                  {data.averageRating?.toFixed(1) ?? data.star?.toFixed(1) ?? '4.9'}
                </span>
              </div>
              <p className="mt-1 text-sm text-neutral-500">
                {data.place}
                {data.distance ? ` · ${data.distance} km` : ''}
              </p>
            </div>
          </div>

          {/* Right Side: Share Button */}
          <div className="flex items-start md:ml-auto">
            <Button
              variant="outline"
              size="sm"
              className="bg-white border-neutral-300 hover:bg-neutral-50"
            >
              <Share2 className="mr-2 h-4 w-4" />
              Share
            </Button>
          </div>
        </div>
      </section>

      {/* Divider */}
      <hr className="border-neutral-200" />

      {/* Menu Section */}
      <section className="space-y-6">
        <h2 className="text-display-lg font-extrabold text-neutral-900">Menu</h2>
        <div className="inline-flex gap-2">
          {[
            { id: 'all', label: 'All Menu' },
            { id: 'food', label: 'Food' },
            { id: 'drink', label: 'Drink' },
          ].map((type) => (
            <Button
              key={type.id}
              size="sm"
              variant="outline"
              className={`rounded-full px-6 py-2 text-sm font-medium transition-all ${
                menuType === type.id
                  ? 'bg-primary-100 text-white border-primary-100 hover:bg-primary-100/90'
                  : 'bg-white text-neutral-900 border-neutral-300 hover:bg-neutral-50'
              }`}
              onClick={() => setMenuType(type.id as 'all' | 'food' | 'drink')}
            >
              {type.label}
            </Button>
          ))}
        </div>
        {menus.length === 0 ? (
          <EmptyState title="No menu" description="Try adjusting the filters." />
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {menus.slice(0, 8).map((menu) => (
                <ProductCard key={menu.id} item={menu} restaurantId={data.id} />
              ))}
            </div>
            {menus.length > 8 && (
              <div className="flex justify-center pt-4">
                <Button variant="outline" className="rounded-full border-neutral-300 hover:bg-neutral-50">
                  Show More
                </Button>
              </div>
            )}
          </>
        )}
      </section>

      {/* Review Section */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-display-md font-bold text-neutral-900">Review</h2>
          <div className="flex items-center gap-2">
            <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
            <span className="font-semibold text-neutral-900">
              {data.averageRating?.toFixed(1) ?? data.star?.toFixed(1) ?? '4.9'} ({data.totalReviews ?? 0} Ulasan)
            </span>
          </div>
        </div>
        {data.reviews && data.reviews.length > 0 ? (
          <>
            <div className="grid gap-4 md:grid-cols-2">
              {data.reviews.slice(0, 6).map((review) => (
                <ReviewCard key={review.id} review={review} />
              ))}
            </div>
            {data.reviews.length >= 6 && (
              <div className="flex justify-center">
                <Button variant="outline" className="rounded-full">
                  Show More
                </Button>
              </div>
            )}
          </>
        ) : (
          <EmptyState title="No reviews yet" description="Be the first to review this restaurant." />
        )}
      </section>
      </div>
      {/* Mobile Cart Summary - Fixed at bottom on mobile only */}
      {data && <MobileCartSummary restaurantId={data.id} />}
    </>
  )
}

export default RestaurantPage
