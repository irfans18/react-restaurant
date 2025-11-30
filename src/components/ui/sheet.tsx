import * as SheetPrimitive from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import { cn } from '@lib/utils'
import type { HTMLAttributes } from 'react'

const Sheet = SheetPrimitive.Root
const SheetTrigger = SheetPrimitive.Trigger
const SheetClose = SheetPrimitive.Close

const SheetOverlay = ({ className, ...props }: SheetPrimitive.DialogOverlayProps) => (
  <SheetPrimitive.Overlay
    className={cn('fixed inset-0 bg-black/20 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out', className)}
    {...props}
  />
)

const SheetContent = ({ className, children, side = 'right', ...props }: SheetPrimitive.DialogContentProps & { side?: 'right' | 'left' }) => (
  <SheetPrimitive.Portal>
    <SheetOverlay />
    <SheetPrimitive.Content
      className={cn(
        'fixed top-0 z-50 flex h-screen w-full max-w-md flex-col bg-white p-6 shadow-2xl duration-300 data-[state=open]:animate-in data-[state=closed]:animate-out',
        side === 'right' ? 'right-0 translate-x-0' : 'left-0',
        className,
      )}
      {...props}
    >
      {children}
      <SheetPrimitive.Close className="absolute right-4 top-4 rounded-full border border-slate-200 p-1 text-slate-500 hover:text-slate-900">
        <X className="h-4 w-4" />
        <span className="sr-only">Close</span>
      </SheetPrimitive.Close>
    </SheetPrimitive.Content>
  </SheetPrimitive.Portal>
)

const SheetHeader = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div className={cn('mb-6 flex flex-col gap-1', className)} {...props} />
)

const SheetTitle = ({ className, ...props }: SheetPrimitive.DialogTitleProps) => (
  <SheetPrimitive.Title className={cn('text-2xl font-display text-slate-900', className)} {...props} />
)

const SheetDescription = ({ className, ...props }: SheetPrimitive.DialogDescriptionProps) => (
  <SheetPrimitive.Description className={cn('text-sm text-slate-500', className)} {...props} />
)

export { Sheet, SheetTrigger, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetDescription }
