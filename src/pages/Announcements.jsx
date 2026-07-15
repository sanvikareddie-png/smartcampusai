import React, { useState, useEffect } from 'react'
import axios from 'axios'
import { RxSpeakerLoud, RxPlus, RxCross2, RxPaperPlane } from 'react-icons/rx'
import { RiAlertFill } from 'react-icons/ri'
import toast from 'react-hot-toast'

export default function Announcements() {
  const [announcements, setAnnouncements] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [newAnn, setNewAnn] = useState({
    title: '',
    content: '',
    category: 'General',
    author: ''
  })

  useEffect(() => {
    async function fetchAnnouncements() {
      try {
        setLoading(true)
        const res = await axios.get('/api/announcements')
        setAnnouncements(res.data)
      } catch (err) {
        console.error(err)
        toast.error("Failed to load announcements.")
      } finally {
        setLoading(false)
      }
    }
    fetchAnnouncements()
  }, [])

  const handleCreateAnnouncement = (e) => {
    e.preventDefault()

    if (!newAnn.title || !newAnn.content || !newAnn.author) {
      toast.error("Please fill in all fields.")
      return
    }

    const todayStr = new Date().toISOString().split('T')[0]

    const addedAnn = {
      id: announcements.length + 1,
      title: newAnn.title,
      content: newAnn.content,
      category: newAnn.category,
      date: todayStr,
      author: newAnn.author
    }

    setAnnouncements([addedAnn, ...announcements])
    toast.success("Announcement published successfully!")
    setIsCreateModalOpen(false)
    setNewAnn({
      title: '',
      content: '',
      category: 'General',
      author: ''
    })
  }

  const categories = ['All', 'Urgent', 'Academic', 'Event', 'General']

  const filteredAnnouncements = announcements.filter(ann => {
    return selectedCategory === 'All' || ann.category === selectedCategory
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
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-800 dark:text-slate-100">Notice Board</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Broadcast news, system updates, and urgent alerts across campus.</p>
        </div>
        
        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary-500 hover:bg-primary-600 text-white font-bold shadow-lg shadow-primary-500/20 transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0"
        >
          <RxPlus className="text-lg" />
          <span>Publish Notice</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2.5">
        {categories.map(category => (
          <button
            key={category}
            onClick={() => setSelectedCategory(category)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-300 ${
              selectedCategory === category
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950 shadow-md'
                : 'glass-card text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60'
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {/* Announcements List */}
      <div className="flex flex-col gap-6">
        {filteredAnnouncements.length > 0 ? (
          filteredAnnouncements.map((ann) => (
            <div 
              key={ann.id} 
              className={`p-6 rounded-2xl border transition-all duration-300 flex flex-col md:flex-row justify-between gap-6 group hover:shadow-md ${
                ann.category === 'Urgent'
                  ? 'bg-rose-50/40 dark:bg-rose-950/5 border-rose-200/50 dark:border-rose-900/30'
                  : 'glass-card border-slate-100 dark:border-slate-800/80 hover:border-slate-200 dark:hover:border-slate-700'
              }`}
            >
              <div className="flex gap-4 md:gap-5 flex-1">
                {/* Category Icon */}
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-inner shrink-0 ${
                  ann.category === 'Urgent'
                    ? 'bg-rose-100 text-rose-600 dark:bg-rose-900/20 dark:text-rose-400 animate-pulse'
                    : ann.category === 'Academic'
                    ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400'
                    : ann.category === 'Event'
                    ? 'bg-purple-100 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                }`}>
                  {ann.category === 'Urgent' ? <RiAlertFill className="text-xl" /> : <RxSpeakerLoud className="text-xl" />}
                </div>

                <div className="flex flex-col gap-2">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full ${
                      ann.category === 'Urgent' 
                        ? 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400' 
                        : ann.category === 'Academic' 
                        ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' 
                        : ann.category === 'Event'
                        ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400'
                        : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400'
                    }`}>
                      {ann.category}
                    </span>
                    <span className="text-xs text-slate-400 dark:text-slate-500 font-semibold">{ann.date}</span>
                  </div>

                  <h3 className="font-extrabold text-slate-800 dark:text-slate-100 text-lg group-hover:text-primary-500 dark:group-hover:text-primary-400 transition-colors leading-snug">
                    {ann.title}
                  </h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed max-w-4xl">
                    {ann.content}
                  </p>
                </div>
              </div>

              {/* Publisher Detail */}
              <div className="flex items-end justify-between md:flex-col md:items-end md:justify-center border-t border-slate-150 dark:border-slate-800/40 md:border-t-0 pt-4 md:pt-0 shrink-0">
                <span className="text-xs text-slate-400 dark:text-slate-500 font-semibold">Published by:</span>
                <span className="text-sm font-bold text-slate-700 dark:text-slate-300 md:mt-1">{ann.author}</span>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-12 glass-card rounded-2xl text-slate-400 dark:text-slate-500 font-semibold text-sm">
            No notices found under this category.
          </div>
        )}
      </div>

      {/* Create Announcement Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white dark:bg-slate-950 rounded-2xl shadow-2xl p-8 border border-slate-100 dark:border-slate-800 relative animate-scale-up">
            <button 
              onClick={() => setIsCreateModalOpen(false)}
              className="absolute right-6 top-6 p-2 rounded-xl bg-slate-100 dark:bg-slate-900 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-all"
            >
              <RxCross2 className="text-xl" />
            </button>
            <h2 className="text-xl font-black text-slate-800 dark:text-slate-100 mb-6">Create Campus Notice</h2>

            <form onSubmit={handleCreateAnnouncement} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase">Notice Title</label>
                <input
                  type="text"
                  placeholder="e.g. End Semester Exam Timetable Released"
                  value={newAnn.title}
                  onChange={(e) => setNewAnn({...newAnn, title: e.target.value})}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/40 dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase">Category</label>
                  <select
                    value={newAnn.category}
                    onChange={(e) => setNewAnn({...newAnn, category: e.target.value})}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/40 dark:text-slate-100"
                  >
                    {categories.filter(c => c !== 'All').map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase">Publishing Body</label>
                  <input
                    type="text"
                    placeholder="e.g. Office of the Registrar"
                    value={newAnn.author}
                    onChange={(e) => setNewAnn({...newAnn, author: e.target.value})}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/40 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase">Description / Content</label>
                <textarea
                  placeholder="Type the detailed content of the announcement here..."
                  value={newAnn.content}
                  onChange={(e) => setNewAnn({...newAnn, content: e.target.value})}
                  rows="4"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/40 dark:text-slate-100 resize-none"
                />
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-primary-500 hover:bg-primary-600 text-white font-bold shadow-lg shadow-primary-500/20 transition-all flex items-center gap-2"
                >
                  <RxPaperPlane />
                  <span>Publish Notice</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
