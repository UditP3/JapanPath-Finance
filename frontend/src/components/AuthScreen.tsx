import { useState } from 'react'
import { loginUser, registerUser } from '../services/authApi'
import type { User } from '../types/auth'

interface AuthScreenProps {
  onLogin: (user: User) => void
}

function AuthScreen({ onLogin }: AuthScreenProps) {
  const [isRegistering, setIsRegistering] = useState(false)

  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    if (isRegistering && password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)

    try {
      if (isRegistering) {
        await registerUser({
          username,
          email,
          password,
        })

        // Automatically log in after successful registration.
      }

      const user = await loginUser(email, password)
      onLogin(user)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong. Please try again.',
      )
    } finally {
      setLoading(false)
    }
  }

  function switchMode() {
    setIsRegistering(!isRegistering)
    setError('')
    setPassword('')
    setConfirmPassword('')
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0b1120] px-6 py-12 text-slate-100">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-[#111c30] p-8 shadow-xl">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold tracking-tight">
            <span className="text-blue-400">JapanPath</span> Finance
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Japan Relocation & Financial Intelligence
          </p>
        </div>

        <h2 className="text-2xl font-semibold">
          {isRegistering ? 'Create your account' : 'Welcome back'}
        </h2>

        <p className="mt-2 text-sm text-slate-400">
          {isRegistering
            ? 'Create an account to start planning your finances in Japan.'
            : 'Log in to access your financial planning dashboard.'}
        </p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-5">
          {isRegistering && (
            <div>
              <label
                htmlFor="username"
                className="mb-2 block text-sm font-medium text-slate-300"
              >
                Username
              </label>

              <input
                id="username"
                type="text"
                required
                minLength={3}
                maxLength={50}
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none focus:border-blue-400"
                placeholder="Your username"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-slate-300"
            >
              Email address
            </label>

            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none focus:border-blue-400"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-medium text-slate-300"
            >
              Password
            </label>

            <input
              id="password"
              type="password"
              required
              minLength={8}
              maxLength={128}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none focus:border-blue-400"
              placeholder="At least 8 characters"
            />
          </div>

          {isRegistering && (
            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-2 block text-sm font-medium text-slate-300"
              >
                Confirm password
              </label>

              <input
                id="confirmPassword"
                type="password"
                required
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none focus:border-blue-400"
                placeholder="Enter your password again"
              />
            </div>
          )}

          {error && (
            <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading
              ? 'Please wait...'
              : isRegistering
                ? 'Create account'
                : 'Log in'}
          </button>
        </form>

        <div className="mt-7 border-t border-slate-800 pt-6 text-center">
          <p className="text-sm text-slate-400">
            {isRegistering
              ? 'Already have an account?'
              : "Don't have an account?"}
          </p>

          <button
            type="button"
            onClick={switchMode}
            className="mt-2 text-sm font-semibold text-blue-400 hover:text-blue-300"
          >
            {isRegistering ? 'Log in instead' : 'Create an account'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default AuthScreen