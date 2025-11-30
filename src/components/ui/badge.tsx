import { cn } from '@lib/utils'

type BadgeProps = React.HTMLAttributes<HTMLSpanElement> & {
  variant?: 'default' | 'outline'
}

export const Badge = ({ className, variant = 'default', ...props }: BadgeProps) => {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-3 py-1 text-xs font-medium',
        variant === 'default' ? 'bg-brand-100 text-brand-700' : 'border border-slate-200 text-slate-600',
        className,
      )}
      {...props}
    />
  )
}
