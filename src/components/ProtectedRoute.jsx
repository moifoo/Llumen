import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ children }) {
  const { user, loading, openAuthModal } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#7fff00]"></div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
        <h2 className="text-2xl font-bold text-white mb-4 font-sans">Sign in required</h2>
        <p className="text-gray-400 mb-8 max-w-md font-sans">
          You need an account to view this page. Sign in or create one to start tracking your AI footprint.
        </p>
        <button
          onClick={() => openAuthModal('login')}
          className="bg-[#7fff00] hover:bg-[#66cc00] text-[#0d1f1a] font-bold py-3 px-8 rounded-lg transition-colors font-sans"
        >
          Sign In / Register
        </button>
      </div>
    )
  }

  return children
}
