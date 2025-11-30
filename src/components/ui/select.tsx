import * as SelectPrimitive from '@radix-ui/react-select'
import { ChevronDown, Check } from 'lucide-react'
import { cn } from '@lib/utils'

const Select = SelectPrimitive.Root
const SelectGroup = SelectPrimitive.Group
const SelectValue = SelectPrimitive.Value
const SelectTrigger = ({ className, ...props }: SelectPrimitive.SelectTriggerProps) => (
  <SelectPrimitive.Trigger
    className={cn(
      'flex h-11 w-full items-center justify-between gap-2 rounded-full border border-slate-200 bg-white px-4 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-400',
      className,
    )}
    {...props}
  >
    <SelectValue />
    <ChevronDown className="h-4 w-4" />
  </SelectPrimitive.Trigger>
)

const SelectContent = ({ className, children, ...props }: SelectPrimitive.SelectContentProps) => (
  <SelectPrimitive.Content
    className={cn('z-50 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-lg', className)}
    {...props}
  >
    <SelectPrimitive.Viewport className="p-2">{children}</SelectPrimitive.Viewport>
  </SelectPrimitive.Content>
)

const SelectItem = ({ className, children, ...props }: SelectPrimitive.SelectItemProps) => (
  <SelectPrimitive.Item
    className={cn(
      'flex cursor-pointer select-none items-center justify-between rounded-full px-4 py-2 text-sm text-slate-700 focus:bg-slate-100',
      className,
    )}
    {...props}
  >
    <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
    <SelectPrimitive.ItemIndicator>
      <Check className="h-4 w-4" />
    </SelectPrimitive.ItemIndicator>
  </SelectPrimitive.Item>
)

export { Select, SelectGroup, SelectValue, SelectTrigger, SelectContent, SelectItem }
