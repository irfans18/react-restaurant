import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { User } from 'lucide-react'
import { toast } from 'sonner'
import { Input } from '@components/ui/input'
import { Button } from '@components/ui/button'
import { useAuth } from '@context/auth-context'
import type { User as UserType } from '@models'

const schema = z.object({
  name: z.string().min(2),
  phone: z.string().min(8),
})

type ProfileValues = z.infer<typeof schema>

const ProfilePage = () => {
  const { user, updateProfile } = useAuth()
  const [isUpdating, setIsUpdating] = useState(false)
  const [optimisticUser, setOptimisticUser] = useState<UserType | null>(null)
  const form = useForm<ProfileValues>({ resolver: zodResolver(schema), defaultValues: { name: '', phone: '' } })

  // Use optimistic user if available, otherwise use actual user
  const displayUser = optimisticUser || user

  useEffect(() => {
    if (user) {
      form.reset({ name: user.name, phone: user.phone })
      // Reset optimistic user when actual user changes
      setOptimisticUser(null)
    }
  }, [form, user])

  const onSubmit = async (values: ProfileValues) => {
    if (!user) return

    // Optimistically update the UI immediately
    const optimisticUpdate: UserType = {
      ...user,
      name: values.name,
      phone: values.phone,
    }
    setOptimisticUser(optimisticUpdate)
    setIsUpdating(true)

    // Show success toast immediately (optimistic)
    const toastId = toast.success('Profile updated')

    try {
      // Make the actual API call
      await updateProfile(values)
      // Clear optimistic state after successful update
      setOptimisticUser(null)
    } catch (error) {
      // Rollback to previous state on error
      setOptimisticUser(null)
      // Dismiss the optimistic success toast
      toast.dismiss(toastId)
      toast.error(error instanceof Error ? error.message : 'Failed to update profile')
    } finally {
      setIsUpdating(false)
    }
  }

  if (!user) return null

  return (
    <>
      <h1 className="mb-6 text-3xl font-display">Profile</h1>
      <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-soft">
        <form className="space-y-6" onSubmit={form.handleSubmit(onSubmit)}>
          <div className="flex justify-center">
            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-slate-100">
              <User className="h-12 w-12 text-slate-600" />
            </div>
          </div>
          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Name</label>
              <Input {...form.register('name')} defaultValue={displayUser?.name ?? ''} />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Email</label>
              <Input type="email" value={displayUser?.email ?? ''} disabled className="bg-slate-50" />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Nomor Handphone</label>
              <Input {...form.register('phone')} defaultValue={displayUser?.phone ?? ''} />
            </div>
          </div>
          <Button type="submit" className="w-full bg-brand-500 hover:bg-brand-600" disabled={isUpdating}>
            {isUpdating ? 'Updating...' : 'Update Profile'}
          </Button>
        </form>
      </div>
    </>
  )
}

export default ProfilePage
