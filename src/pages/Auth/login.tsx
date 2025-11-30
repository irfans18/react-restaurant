import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { Input } from '@components/ui/input'
import { PasswordInput } from '@components/ui/password-input'
import { Button } from '@components/ui/button'
import { AuthLayout } from '@components/common/auth-layout'
import { useAuth } from '@context/auth-context'
import { useLocation, useNavigate, type Location } from 'react-router-dom'
import { useState } from 'react'

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  rememberMe: z.boolean().optional(),
})

type LoginValues = z.infer<typeof schema>

const LoginPage = () => {
  const form = useForm<LoginValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '', rememberMe: false },
  })
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [error, setError] = useState<string | null>(null)

  const onSubmit = async (values: LoginValues) => {
    try {
      setError(null)
      await login(values)
      const redirectPath = (location.state as { from?: Location })?.from?.pathname ?? '/'
      navigate(redirectPath, { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to login')
    }
  }

  return (
    <AuthLayout title="Welcome Back" subtitle="Good to see you again! Let's eat">
      <form className="space-y-5" onSubmit={form.handleSubmit(onSubmit)}>
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700">Email</label>
          <Input type="email" placeholder="Enter your email" {...form.register('email')} />
          {form.formState.errors.email && (
            <p className="text-sm text-red-500">{form.formState.errors.email.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700">Password</label>
          <PasswordInput placeholder="Enter your password" {...form.register('password')} />
          {form.formState.errors.password && (
            <p className="text-sm text-red-500">{form.formState.errors.password.message}</p>
          )}
        </div>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="rememberMe"
            {...form.register('rememberMe')}
            className="h-4 w-4 rounded border-slate-300 text-brand-500 focus:ring-brand-500"
          />
          <label htmlFor="rememberMe" className="text-sm text-slate-600">
            Remember Me
          </label>
        </div>

        {error && <p className="text-sm text-red-500">{error}</p>}

        <Button type="submit" className="w-full bg-brand-500 hover:bg-brand-600" size="lg">
          Login
        </Button>
      </form>
    </AuthLayout>
  )
}

export default LoginPage
