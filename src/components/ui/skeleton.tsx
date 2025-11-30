import { cn } from '@lib/utils'

type SkeletonProps = {
  className?: string
}

const Skeleton = ({ className }: SkeletonProps) => {
  return <div className={cn('animate-pulse rounded-2xl bg-slate-100', className)} />
}

export { Skeleton }
