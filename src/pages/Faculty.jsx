import React, { useState, useEffect } from 'react'
import axios from 'axios'
import { RxMagnifyingGlass, RxEnvelopeClosed, RxCalendar, RxBookmark } from 'react-icons/rx'
import toast from 'react-hot-toast'

export default function Faculty() {
  const [faculty, setFaculty] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedDept, setSelectedDept] = useState('All')

  useEffect(() => {
    async function fetchFaculty() {
      try {
        setLoading(true)
        const res = await axios.get('/api/faculty')
        setFaculty(res.data)
      } catch (err) {
        console.error(err)
        toast.error("Failed to load faculty directory.")
      } finally {
        setLoading(false)
      }
    }
    fetchFaculty()
  }, [])

  const departments = ['All', 'Computer Science', 'Biotechnology', 'Physics', 'Mathematics']

  const filteredFaculty = faculty.filter(f => {
    const matchesSearch = f.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          f.courses.some(c => c.toLowerCase().includes(searchQuery.toLowerCase()))
    const matchesDept = selectedDept === 'All' || f.department === selectedDept
    return matchesSearch && matchesDept
  })

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-800 dark:text-slate-100">Faculty Directory</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Directory of professors, lecturers, and academic advisors.</p>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-card rounded-2xl p-5 flex flex-col md:flex-row gap-4 items-center justify-between">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <RxMagnifyingGlass className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 text-lg" />
          <input
            type="text"
            placeholder="Search by name or course taught..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/40 dark:text-slate-100 transition-all"
          />
        </div>

        {/* Filter */}
        <div className="flex gap-2 w-full md:w-auto">
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="w-full md:w-56 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/40 dark:text-slate-100 transition-all"
          >
            {departments.map(dept => (
              <option key={dept} value={dept}>{dept}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredFaculty.length > 0 ? (
          filteredFaculty.map((f) => (
            <div key={f.id} className="glass-card rounded-2xl p-6 flex flex-col justify-between hover:shadow-lg transition-all duration-300 border border-slate-100 dark:border-slate-800/80 group">
              <div className="flex flex-col gap-4">
                {/* Header details */}
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500/10 to-indigo-500/10 text-purple-600 dark:text-purple-400 font-bold text-lg flex items-center justify-center shadow-inner group-hover:scale-105 transition-transform duration-300">
                    {f.name.replace("Dr. ", "").replace("Prof. ", "").split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <h3 className="font-extrabold text-slate-800 dark:text-slate-200 group-hover:text-primary-500 dark:group-hover:text-primary-400 transition-colors">{f.name}</h3>
                    <p className="text-xs font-semibold text-primary-500 dark:text-primary-400">{f.designation}</p>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">{f.department}</span>
                  </div>
                </div>

                {/* Info List */}
                <div className="flex flex-col gap-2.5 pt-4 border-t border-slate-100 dark:border-slate-800/60">
                  <div className="flex items-center gap-2.5 text-xs text-slate-500 dark:text-slate-400">
                    <RxEnvelopeClosed className="text-sm text-slate-400" />
                    <span className="font-medium hover:underline cursor-pointer">{f.email}</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-xs text-slate-500 dark:text-slate-400">
                    <RxCalendar className="text-sm text-slate-400" />
                    <span>Office: <strong className="text-slate-700 dark:text-slate-300">{f.office_hours}</strong></span>
                  </div>
                </div>

                {/* Courses */}
                <div className="flex flex-col gap-1.5 pt-3">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide">
                    <RxBookmark className="text-slate-400" />
                    <span>Courses Taught</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {f.courses.map((course, i) => (
                      <span key={i} className="text-[10px] font-bold bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 px-2 py-0.5 rounded-full">
                        {course}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/60 flex gap-2">
                <a 
                  href={`mailto:${f.email}`}
                  className="flex-1 text-center py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 font-bold text-xs transition-all duration-300"
                >
                  Send Email
                </a>
                <button 
                  onClick={() => toast.success(`Appointment requested with ${f.name}. We will notify you via email.`)}
                  className="flex-1 text-center py-2.5 rounded-xl bg-primary-500 hover:bg-primary-600 text-white font-bold text-xs shadow-md shadow-primary-500/10 hover:shadow-primary-500/25 transition-all duration-300"
                >
                  Book Office Hour
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-10 text-slate-400 dark:text-slate-500 text-sm font-semibold">
            No faculty members match your query.
          </div>
        )}
      </div>
    </div>
  )
}
