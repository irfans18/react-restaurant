import { Skeleton } from '@components/ui/skeleton'

type LoadingSkeletonProps = {
  rows?: number
}

export const LoadingSkeleton = ({ rows = 4 }: LoadingSkeletonProps) => {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, index) => (
        <Skeleton key={index} className="h-6 w-full" />
      ))}
    </div>
  )
}
