import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Leaf, LogOut } from 'lucide-react'

export default function Navbar() {
  const { user, signOut, openAuthModal } = useAuth()
  const location = useLocation()

  const isActive = (path) => location.pathname === path

  const navLinkClass = (path) => `transition-colors text-xs font-mono uppercase tracking-widest ${
    isActive(path) ? 'text-acid' : 'text-gray-400 hover:text-white'
  }`

  const handleProtectedClick = (e) => {
    if (!user) {
      e.preventDefault()
      openAuthModal('login')
    }
  }

  return (
    <nav className="border-b border-forest-light bg-forest/90 backdrop-blur-md sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link to="/" className="flex items-center">
            <span className="font-bebas text-3xl tracking-wider text-acid pt-1">LLUMEN</span>
          </Link>

          <div className="hidden md:flex space-x-8 items-center">
            <Link to="/" className={navLinkClass('/')}>Home</Link>
            <Link to="/calculator" className={navLinkClass('/calculator')}>Calculator</Link>
            <Link to="/dashboard" onClick={handleProtectedClick} className={navLinkClass('/dashboard')}>Dashboard</Link>
            <Link to="/history" onClick={handleProtectedClick} className={navLinkClass('/history')}>History</Link>
            <Link to="/about" className={navLinkClass('/about')}>About</Link>
            <Link to="/contact" className={navLinkClass('/contact')}>Contact</Link>
          </div>

          <div className="flex items-center space-x-4">
            {user ? (
              <div className="flex items-center space-x-4">
                <span className="text-xs text-gray-400 hidden sm:block font-mono tracking-widest uppercase">
                  {user.user_metadata.display_name || user.email}
                </span>
                <button
                  onClick={signOut}
                  className="border border-forest-light hover:border-acid text-acid px-4 py-1.5 rounded text-xs font-mono uppercase tracking-widest transition-colors"
                >
                  Logout
                </button>
              </div>
            ) : (
              <button
                onClick={() => openAuthModal('login')}
                className="border border-forest-light hover:border-acid text-acid px-4 py-1.5 rounded text-xs font-mono uppercase tracking-widest transition-colors"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
