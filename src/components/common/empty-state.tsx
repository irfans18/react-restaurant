import type { ReactNode } from 'react'

type EmptyStateProps = {
  title: string
  description: string
  action?: ReactNode
}

export const EmptyState = ({ title, description, action }: EmptyStateProps) => (
  <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-slate-200 bg-white p-10 text-center">
    <p className="text-2xl font-display text-slate-900">{title}</p>
    <p className="text-sm text-slate-500">{description}</p>
    {action && <div className="mt-2">{action}</div>}
  </div>
)
