import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@components/ui/dialog'
import { Button } from '@components/ui/button'
import { Textarea } from '@components/ui/textarea'
import { Star } from 'lucide-react'
import type { ReviewPayload } from '@models'
import { toast } from 'sonner'

const schema = z.object({
  star: z.number().min(1).max(5),
  comment: z.string().max(500).optional(),
})

type ReviewFormValues = z.infer<typeof schema>

type ReviewFormDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  restaurantId: number
  transactionId: string
  onSubmit: (payload: ReviewPayload) => Promise<void>
  defaultValues?: { star?: number; comment?: string }
  mode?: 'create' | 'edit'
}

export const ReviewFormDialog = ({
  open,
  onOpenChange,
  restaurantId,
  transactionId,
  onSubmit,
  defaultValues,
  mode = 'create',
}: ReviewFormDialogProps) => {
  const [selectedStars, setSelectedStars] = useState(defaultValues?.star ?? 0)
  const form = useForm<ReviewFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      star: defaultValues?.star ?? 0,
      comment: defaultValues?.comment ?? '',
    },
  })

  const handleSubmit = async (values: ReviewFormValues) => {
    try {
      await onSubmit({
        restaurantId,
        transactionId,
        star: selectedStars || values.star,
        comment: values.comment,
      })
      toast.success(mode === 'create' ? 'Review submitted!' : 'Review updated!')
      onOpenChange(false)
      form.reset()
      setSelectedStars(0)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to submit review')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitle>{mode === 'create' ? 'Write a Review' : 'Edit Review'}</DialogTitle>
        <DialogDescription>Share your experience with this restaurant</DialogDescription>
        <form className="mt-4 space-y-4" onSubmit={form.handleSubmit(handleSubmit)}>
          <div>
            <label className="mb-2 block text-sm font-medium">Rating</label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => {
                    setSelectedStars(star)
                    form.setValue('star', star)
                  }}
                  className="rounded-full p-1 transition-colors hover:bg-amber-50"
                >
                  <Star
                    className={`h-8 w-8 ${
                      star <= selectedStars
                        ? 'fill-amber-400 text-amber-400'
                        : 'fill-slate-200 text-slate-200'
                    }`}
                  />
                </button>
              ))}
            </div>
            {form.formState.errors.star && (
              <p className="mt-1 text-sm text-red-500">{form.formState.errors.star.message}</p>
            )}
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium">Comment (optional)</label>
            <Textarea
              rows={4}
              placeholder="Tell us about your experience..."
              {...form.register('comment')}
            />
            {form.formState.errors.comment && (
              <p className="mt-1 text-sm text-red-500">{form.formState.errors.comment.message}</p>
            )}
          </div>
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={selectedStars === 0 || form.formState.isSubmitting}>
              {form.formState.isSubmitting ? 'Submitting...' : mode === 'create' ? 'Submit' : 'Update'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

