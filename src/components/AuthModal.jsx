import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import { X, Loader2 } from 'lucide-react'

export default function AuthModal() {
  const { isAuthModalOpen, closeAuthModal, authModalView, setAuthModalView } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  if (!isAuthModalOpen) return null

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    if (authModalView === 'register' && password.length < 8) {
      setError('Password must be at least 8 characters')
      setLoading(false)
      return
    }

    try {
      if (authModalView === 'login') {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
        closeAuthModal()
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { display_name: displayName } }
        })
        if (error) throw error
        closeAuthModal()
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const toggleView = () => {
    setError(null)
    setAuthModalView(authModalView === 'login' ? 'register' : 'login')
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4" onClick={closeAuthModal}>
      <div 
        className="bg-[#163229] p-8 rounded-xl w-full max-w-md relative border border-[#2a5245]"
        onClick={(e) => e.stopPropagation()}
      >
        <button 
          onClick={closeAuthModal}
          className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <h2 className="text-2xl font-bold text-white mb-6 font-sans">
          {authModalView === 'login' ? 'Sign In' : 'Create Account'}
        </h2>

        {error && (
          <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-3 rounded mb-4 text-sm font-mono">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {authModalView === 'register' && (
            <div>
              <label className="block text-sm text-gray-300 mb-1 font-sans">Display Name</label>
              <input
                type="text"
                required
                className="w-full bg-[#0d1f1a] border border-[#2a5245] rounded-lg p-2.5 text-white focus:outline-none focus:border-[#7fff00] transition-colors"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
              />
            </div>
          )}
          
          <div>
            <label className="block text-sm text-gray-300 mb-1 font-sans">Email</label>
            <input
              type="email"
              required
              className="w-full bg-[#0d1f1a] border border-[#2a5245] rounded-lg p-2.5 text-white focus:outline-none focus:border-[#7fff00] transition-colors"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1 font-sans">Password</label>
            <input
              type="password"
              required
              className="w-full bg-[#0d1f1a] border border-[#2a5245] rounded-lg p-2.5 text-white focus:outline-none focus:border-[#7fff00] transition-colors"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#7fff00] hover:bg-[#66cc00] text-[#0d1f1a] font-bold py-3 rounded-lg transition-colors flex items-center justify-center font-sans mt-2 disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (authModalView === 'login' ? 'Sign In' : 'Create Account')}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-400 font-sans">
          {authModalView === 'login' ? (
            <p>
              Don't have an account?{' '}
              <button onClick={toggleView} className="text-[#7fff00] hover:underline font-medium">
                Register &rarr;
              </button>
            </p>
          ) : (
            <p>
              Already have an account?{' '}
              <button onClick={toggleView} className="text-[#7fff00] hover:underline font-medium">
                Sign In &rarr;
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
