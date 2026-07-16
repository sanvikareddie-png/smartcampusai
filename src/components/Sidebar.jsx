import React from 'react'
import { NavLink } from 'react-router-dom'
import { 
  RxDashboard, 
  RxPerson, 
  RxCalendar, 
  RxSpeakerLoud, 
  RxChatBubble, 
  RxSun, 
  RxMoon, 
  RxEyeOpen,
  RxExit
} from 'react-icons/rx'
import { FiUsers } from 'react-icons/fi'
import { useAuth } from '../context/AuthContext'

export default function Sidebar({ darkMode, setDarkMode }) {
  const { user, logout } = useAuth()
  
  const menuItems = [
    { name: 'Dashboard', path: '/', icon: RxDashboard },
    { name: 'Students', path: '/students', icon: RxPerson },
    { name: 'Faculty', path: '/faculty', icon: FiUsers },
    { name: 'Attendance', path: '/attendance', icon: RxCalendar },
    { name: 'Announcements', path: '/announcements', icon: RxSpeakerLoud },
    { name: 'AI Chat Assistant', path: '/chat', icon: RxChatBubble },
  ]

  return (
    <aside className="w-64 h-screen fixed left-0 top-0 glass-panel border-r border-slate-200 dark:border-slate-800 flex flex-col justify-between p-6 z-30 transition-all duration-300">
      <div className="flex flex-col gap-8">
        {/* Logo/Brand */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary-500 to-secondary-500 flex items-center justify-center text-white font-bold text-xl shadow-md shadow-primary-500/20">
            S
          </div>
          <div>
            <h1 className="font-bold text-lg leading-none text-slate-800 dark:text-slate-100">SmartCampus</h1>
            <span className="text-xs text-slate-400 dark:text-slate-500 font-semibold tracking-wider uppercase">AI Platform</span>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex flex-col gap-1.5">
          {menuItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) => `
                flex items-center gap-3.5 px-4 py-3 rounded-xl font-medium text-[15px] transition-all duration-300 group
                ${isActive 
                  ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/25' 
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-100'
                }
              `}
            >
              <item.icon className="text-xl transition-transform duration-300 group-hover:scale-110" />
              <span>{item.name}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Sidebar Footer (Dark Mode & User Profile) */}
      <div className="flex flex-col gap-5 pt-6 border-t border-slate-200/60 dark:border-slate-800/60">
        {/* Theme Toggle Button */}
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="flex items-center justify-between w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/40 hover:text-slate-900 dark:hover:text-slate-100 transition-all duration-300"
        >
          <span className="text-sm font-semibold">Theme</span>
          {darkMode ? (
            <RxSun className="text-lg text-amber-500 animate-spin-slow" />
          ) : (
            <RxMoon className="text-lg text-slate-600" />
          )}
        </button>

        {/* User Card & Sign Out */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary-500/20 to-secondary-500/20 overflow-hidden border border-slate-200 dark:border-slate-800 flex items-center justify-center text-primary-500 font-bold text-sm">
              {user?.name ? user.name.split(' ').map(n => n[0]).join('') : 'U'}
            </div>
            <div className="flex flex-col flex-1 min-w-0">
              <span className="text-sm font-bold text-slate-800 dark:text-slate-200 truncate">{user?.name || 'User'}</span>
              <span className="text-xs text-slate-400 dark:text-slate-500 capitalize truncate">{user?.role || 'Guest'}</span>
            </div>
          </div>
          
          <button
            onClick={logout}
            className="flex items-center justify-center gap-2 w-full px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/20 hover:border-rose-300 dark:hover:border-rose-900/60 font-semibold text-sm transition-all duration-300 active:scale-[0.98]"
          >
            <RxExit className="text-lg" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </aside>
  )
}
