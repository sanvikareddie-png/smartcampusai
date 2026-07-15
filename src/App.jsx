import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import Sidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import Students from './pages/Students'
import Faculty from './pages/Faculty'
import Attendance from './pages/Attendance'
import Announcements from './pages/Announcements'
import AIChat from './pages/AIChat'
import './App.css'

function App() {
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode')
    return saved === 'true' || (!('darkMode' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)
  })

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark')
      localStorage.setItem('darkMode', 'true')
    } else {
      document.documentElement.classList.remove('dark')
      localStorage.setItem('darkMode', 'false')
    }
  }, [darkMode])

  return (
    <Router>
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex transition-colors duration-300 antialiased font-sans">
        
        {/* Toast Notifier */}
        <Toaster 
          position="top-right" 
          toastOptions={{
            duration: 3000,
            style: {
              background: darkMode ? '#0f172a' : '#ffffff',
              color: darkMode ? '#f8fafc' : '#0f172a',
              border: darkMode ? '1px solid #1e293b' : '1px solid #f1f5f9',
              borderRadius: '14px',
              fontWeight: 500,
              fontSize: '14px'
            }
          }} 
        />

        {/* Navigation Sidebar */}
        <Sidebar darkMode={darkMode} setDarkMode={setDarkMode} />

        {/* Main Content Area */}
        <main className="flex-1 ml-64 p-8 min-h-screen bg-gradient-to-br from-slate-50/50 via-white to-slate-50/50 dark:from-slate-950 dark:via-slate-900/60 dark:to-slate-955 overflow-y-auto">
          <div className="max-w-7xl mx-auto py-2">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/students" element={<Students />} />
              <Route path="/faculty" element={<Faculty />} />
              <Route path="/attendance" element={<Attendance />} />
              <Route path="/announcements" element={<Announcements />} />
              <Route path="/chat" element={<AIChat />} />
            </Routes>
          </div>
        </main>
      </div>
    </Router>
  )
}

export default App

