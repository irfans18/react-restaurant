import dayjs from 'dayjs'
import { Card, CardContent } from '@components/ui/card'
import type { Review } from '@models'
import { Star } from 'lucide-react'

type ReviewCardProps = {
  review: Review
}

export const ReviewCard = ({ review }: ReviewCardProps) => {
  const userInitials = review.user.name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  return (
    <Card>
      <CardContent className="space-y-3 p-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-neutral-200 text-sm font-semibold text-neutral-700">
            {userInitials}
          </div>
          <div className="flex-1">
            <p className="font-semibold text-neutral-900">{review.user.name}</p>
            <p className="text-xs text-neutral-500">
              {dayjs(review.createdAt).format('D MMMM YYYY, HH:mm')}
            </p>
          </div>
        </div>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              className={`h-4 w-4 ${star <= review.star ? 'fill-yellow-400 text-yellow-400' : 'text-neutral-300'}`}
            />
          ))}
        </div>
        <p className="text-sm text-neutral-600">{review.comment || 'No comment provided.'}</p>
      </CardContent>
    </Card>
  )
}
