import React, { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { RxEyeOpen, RxEyeClosed, RxLockClosed, RxEnvelopeClosed } from 'react-icons/rx'
import toast from 'react-hot-toast'

export default function Login() {
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email || !password) {
      toast.error('Please enter both email and password.')
      return
    }

    setIsLoading(true)
    const result = await login(email, password)
    setIsLoading(false)

    if (result.success) {
      toast.success('Logged in successfully!')
    } else {
      toast.error(result.error)
    }
  }

  // Pre-fill credentials helper
  const handleQuickLogin = (roleEmail) => {
    setEmail(roleEmail)
    setPassword('password123')
  }

  return (
    <div className="min-h-screen w-full relative flex items-center justify-center overflow-hidden bg-slate-950 text-slate-100 font-sans p-4">
      {/* Decorative Blur Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-primary-500/10 blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-secondary-500/10 blur-[120px] pointer-events-none"></div>
      <div className="absolute top-[40%] right-[20%] w-[30%] h-[30%] rounded-full bg-accent-500/5 blur-[100px] pointer-events-none"></div>

      <div className="w-full max-w-md relative z-10 animate-scale-up">
        {/* Logo and Brand */}
        <div className="flex flex-col items-center mb-8 text-center">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-primary-500 via-secondary-500 to-accent-500 flex items-center justify-center text-white font-extrabold text-2xl shadow-xl shadow-primary-500/20 mb-3 animate-spin-slow">
            S
          </div>
          <h1 className="text-3xl font-black tracking-tight text-white">SmartCampus <span className="text-gradient-primary font-extrabold text-2xl uppercase tracking-widest text-[15px] block mt-1">AI Administrative Portal</span></h1>
          <p className="text-slate-400 text-sm mt-2">Sign in to manage student records, view attendance metrics and converse with the assistant.</p>
        </div>

        {/* Login Form Panel */}
        <div className="glass-panel border-slate-800 bg-slate-900/40 rounded-3xl p-8 shadow-2xl relative overflow-hidden backdrop-blur-xl">
          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            
            {/* Email Field */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Email Address</label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-lg">
                  <RxEnvelopeClosed />
                </div>
                <input 
                  type="email"
                  placeholder="name@univ.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-slate-950/60 border border-slate-800 focus:border-primary-500 rounded-2xl focus:outline-none focus:ring-1 focus:ring-primary-500/50 text-[15px] transition-all duration-300"
                  required
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="flex flex-col gap-2">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Password</label>
              </div>
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-lg">
                  <RxLockClosed />
                </div>
                <input 
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-11 pr-12 py-3 bg-slate-950/60 border border-slate-800 focus:border-primary-500 rounded-2xl focus:outline-none focus:ring-1 focus:ring-primary-500/50 text-[15px] transition-all duration-300"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors text-lg"
                >
                  {showPassword ? <RxEyeClosed /> : <RxEyeOpen />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-500 hover:to-secondary-500 text-white font-bold rounded-2xl shadow-lg shadow-primary-500/20 active:scale-[0.98] transition-all duration-300 flex items-center justify-center gap-2 text-[15px]"
            >
              {isLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Signing In...</span>
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          {/* Quick Demo Logins */}
          <div className="mt-8 pt-6 border-t border-slate-800">
            <span className="text-[11px] font-black text-slate-500 uppercase tracking-widest block mb-3 text-center">Demo Fast Login Credentials</span>
            <div className="grid grid-cols-3 gap-2">
              <button 
                type="button" 
                onClick={() => handleQuickLogin('admin@univ.edu')} 
                className="py-2 px-1 text-[11px] bg-slate-900 border border-slate-800/80 hover:border-primary-500 hover:bg-primary-950/20 text-slate-300 font-bold rounded-xl transition-all duration-300 truncate"
              >
                Super Admin
              </button>
              <button 
                type="button" 
                onClick={() => handleQuickLogin('faculty@univ.edu')} 
                className="py-2 px-1 text-[11px] bg-slate-900 border border-slate-800/80 hover:border-secondary-500 hover:bg-secondary-950/20 text-slate-300 font-bold rounded-xl transition-all duration-300 truncate"
              >
                Faculty Member
              </button>
              <button 
                type="button" 
                onClick={() => handleQuickLogin('student@univ.edu')} 
                className="py-2 px-1 text-[11px] bg-slate-900 border border-slate-800/80 hover:border-accent-500 hover:bg-accent-950/20 text-slate-300 font-bold rounded-xl transition-all duration-300 truncate"
              >
                Student
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-slate-500 mt-6">
          Authorized personnel only. SmartCampus © 2026.
        </p>
      </div>
    </div>
  )
}
