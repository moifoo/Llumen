import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { Loader2, CheckCircle2 } from 'lucide-react'

export default function Contact() {
  const [formData, setFormData] = useState({ name: '', email: '', subject: 'General Inquiry', message: '' })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const { error: sbError } = await supabase.from('contact_submissions').insert([formData])
      if (sbError) throw sbError
      setSuccess(true)
      setFormData({ name: '', email: '', subject: 'General Inquiry', message: '' })
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8 bg-forest">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bebas text-white mb-4 tracking-wide uppercase">Contact Us</h1>
          <p className="text-xs text-gray-400 font-mono tracking-wide">Have a question, feature request, or data correction? Let us know.</p>
        </div>

        <div className="bg-forest-light border border-forest-lighter p-8 rounded-xl shadow-xl">
          {success ? (
            <div className="text-center py-12">
              <CheckCircle2 className="w-16 h-16 text-acid mx-auto mb-4" />
              <h2 className="text-3xl font-bebas text-white mb-2 tracking-wide uppercase">Message Sent!</h2>
              <p className="text-gray-400 mb-6 font-mono text-xs">We'll get back to you as soon as possible.</p>
              <button 
                onClick={() => setSuccess(false)}
                className="text-acid hover:underline font-mono text-xs tracking-widest uppercase"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-3 rounded text-sm">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-mono tracking-widest uppercase text-gray-500 mb-2">Name</label>
                  <input
                    type="text"
                    required
                    className="w-full bg-forest border border-forest-lighter rounded-lg p-3 text-white focus:outline-none focus:border-acid transition-colors font-mono text-sm"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono tracking-widest uppercase text-gray-500 mb-2">Email</label>
                  <input
                    type="email"
                    required
                    className="w-full bg-forest border border-forest-lighter rounded-lg p-3 text-white focus:outline-none focus:border-acid transition-colors font-mono text-sm"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono tracking-widest uppercase text-gray-500 mb-2">Subject</label>
                <select
                  className="w-full bg-forest border border-forest-lighter rounded-lg p-3 text-white focus:outline-none focus:border-acid transition-colors appearance-none font-mono text-sm"
                  value={formData.subject}
                  onChange={(e) => setFormData({...formData, subject: e.target.value})}
                >
                  <option>General Inquiry</option>
                  <option>Bug Report</option>
                  <option>Data Correction</option>
                  <option>Feature Request</option>
                  <option>Partnership</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono tracking-widest uppercase text-gray-500 mb-2">Message</label>
                <textarea
                  required
                  rows="5"
                  className="w-full bg-forest border border-forest-lighter rounded-lg p-3 text-white focus:outline-none focus:border-acid transition-colors resize-y font-mono text-sm"
                  value={formData.message}
                  onChange={(e) => setFormData({...formData, message: e.target.value})}
                ></textarea>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-acid hover:bg-acid-dark text-forest font-bold py-4 rounded-lg transition-colors flex items-center justify-center tracking-widest uppercase text-sm font-mono disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Send Message'}
              </button>
            </form>
          )}
        </div>

        <div className="text-center mt-8 text-gray-400 font-mono text-xs">
          Prefer GitHub? <a href="https://github.com" className="text-acid hover:underline">Open an issue</a> on our repository.
        </div>
      </div>
    </div>
  )
}
