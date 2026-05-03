import { Github, Heart } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="border-t border-[#2a5245] bg-[#0d1f1a] mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="md:flex md:items-center md:justify-between">
          <div className="flex justify-center md:justify-start space-x-6 md:order-2">
            <Link to="/about" className="text-gray-400 hover:text-white text-sm font-sans">
              About
            </Link>
            <Link to="/contact" className="text-gray-400 hover:text-white text-sm font-sans">
              Contact
            </Link>
            <a href="https://github.com/moifoo/llumen" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white">
              <span className="sr-only">GitHub</span>
              <Github className="h-5 w-5" />
            </a>
          </div>
          <div className="mt-8 md:mt-0 md:order-1 flex flex-col md:flex-row items-center space-y-2 md:space-y-0 md:space-x-2 text-center md:text-left text-sm text-gray-400 font-sans">
            <p>&copy; {new Date().getFullYear()} LLumen.</p>
            <p className="flex items-center">
              Made with <Heart className="w-4 h-4 mx-1 text-[#7fff00]" /> for the planet.
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}
