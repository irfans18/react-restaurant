import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { Input } from '@components/ui/input'
import { Button } from '@components/ui/button'
import { useAuth } from '@context/auth-context'

const schema = z.object({
  name: z.string().min(2),
  phone: z.string().min(8),
  currentPassword: z.string().optional(),
  newPassword: z.string().optional(),
})

type ProfileValues = z.infer<typeof schema>

const ProfilePage = () => {
  const { user, updateProfile } = useAuth()
  const form = useForm<ProfileValues>({ resolver: zodResolver(schema), defaultValues: { name: '', phone: '' } })

  useEffect(() => {
    if (user) {
      form.reset({ name: user.name, phone: user.phone, currentPassword: '', newPassword: '' })
    }
  }, [form, user])

  const onSubmit = async (values: ProfileValues) => {
    await updateProfile(values)
  }

  if (!user) return null

  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-8 pt-[120px] md:px-10 lg:px-[120px]">
      <h1 className="text-3xl font-display">Profile</h1>
      <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-soft">
        <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
          <div>
            <label className="text-sm font-medium">Name</label>
            <Input {...form.register('name')} />
          </div>
          <div>
            <label className="text-sm font-medium">Phone</label>
            <Input {...form.register('phone')} />
          </div>
          <div>
            <label className="text-sm font-medium">Current Password</label>
            <Input type="password" {...form.register('currentPassword')} />
          </div>
          <div>
            <label className="text-sm font-medium">New Password</label>
            <Input type="password" {...form.register('newPassword')} />
          </div>
          <Button type="submit">Save changes</Button>
        </form>
      </div>
    </div>
  )
}

export default ProfilePage
