import React, { useState, useEffect } from 'react'
import axios from 'axios'
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid 
} from 'recharts'
import { 
  RxPerson, 
  RxCalendar, 
  RxSpeakerLoud, 
  RxArrowTopRight 
} from 'react-icons/rx'
import { FiUsers } from 'react-icons/fi'
import toast from 'react-hot-toast'

export default function Dashboard() {
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalFaculty: 0,
    avgAttendance: 0,
    activeAnnouncements: 0
  })
  const [attendanceData, setAttendanceData] = useState([])
  const [deptData, setDeptData] = useState([])
  const [announcements, setAnnouncements] = useState([])

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true)
        const [studentsRes, facultyRes, attendanceRes, announcementsRes] = await Promise.all([
          axios.get('/api/students'),
          axios.get('/api/faculty'),
          axios.get('/api/attendance'),
          axios.get('/api/announcements')
        ])

        // Statistics
        const students = studentsRes.data
        const faculty = facultyRes.data
        const attendance = attendanceRes.data
        const anns = announcementsRes.data

        const avgAttend = Math.round(attendance.reduce((sum, curr) => sum + curr.present_pct, 0) / attendance.length)

        setStats({
          totalStudents: students.length,
          totalFaculty: faculty.length,
          avgAttendance: avgAttend,
          activeAnnouncements: anns.length
        })

        // Format Recharts AreaChart: Attendance History
        // Combine history from multiple courses to find daily average
        const dateMap = {}
        attendance.forEach(course => {
          course.history.forEach(h => {
            if (!dateMap[h.date]) {
              dateMap[h.date] = { date: h.date, present: 0, total: 0 }
            }
            dateMap[h.date].present += h.present
            dateMap[h.date].total += h.total
          })
        })
        const formattedAttendance = Object.keys(dateMap).sort().map(d => ({
          date: new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          percentage: Math.round((dateMap[d].present / dateMap[d].total) * 100)
        }))
        setAttendanceData(formattedAttendance)

        // Format Recharts BarChart: Department breakdown
        const depts = {}
        students.forEach(s => {
          depts[s.department] = (depts[s.department] || 0) + 1
        })
        const formattedDepts = Object.keys(depts).map(name => ({
          name,
          students: depts[name]
        }))
        setDeptData(formattedDepts)

        // Filter urgent announcements
        setAnnouncements(anns.slice(0, 3))
      } catch (err) {
        console.error("Error fetching dashboard data:", err)
        toast.error("Failed to load dashboard data. Running with fallback offline data.")
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    )
  }

  const statCards = [
    { title: 'Total Students', value: stats.totalStudents, icon: RxPerson, color: 'from-blue-500/10 to-indigo-500/10 text-blue-600 dark:text-blue-400' },
    { title: 'Faculty Members', value: stats.totalFaculty, icon: FiUsers, color: 'from-purple-500/10 to-pink-500/10 text-purple-600 dark:text-purple-400' },
    { title: 'Avg Attendance', value: `${stats.avgAttendance}%`, icon: RxCalendar, color: 'from-emerald-500/10 to-teal-500/10 text-emerald-600 dark:text-emerald-400' },
    { title: 'Active Board', value: stats.activeAnnouncements, icon: RxSpeakerLoud, color: 'from-amber-500/10 to-orange-500/10 text-amber-600 dark:text-amber-400' }
  ]

  return (
    <div className="flex flex-col gap-8 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-800 dark:text-slate-100">Smart Campus Admin Dashboard</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Real-time overview of students, attendance, faculty statistics, and system alerts.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {statCards.map((card, i) => (
          <div key={i} className="glass-card rounded-2xl p-6 flex items-center justify-between hover:shadow-lg transition-all duration-300 group">
            <div className="flex flex-col gap-2">
              <span className="text-sm font-semibold text-slate-400 dark:text-slate-500 tracking-wide uppercase">{card.title}</span>
              <span className="text-3xl font-black text-slate-800 dark:text-slate-100 group-hover:scale-105 transition-transform duration-300 origin-left">{card.value}</span>
            </div>
            <div className={`w-14 h-14 rounded-2xl bg-gradient-to-tr ${card.color} flex items-center justify-center shadow-inner`}>
              <card.icon className="text-2xl group-hover:scale-110 transition-transform duration-300" />
            </div>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Attendance Area Chart */}
        <div className="glass-card rounded-2xl p-6 lg:col-span-8">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200">Daily Attendance Rate</h2>
              <p className="text-xs text-slate-400 dark:text-slate-500">Aggregated attendance percentages across all departments.</p>
            </div>
            <span className="text-xs font-bold bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300 px-3 py-1 rounded-full">Updated Live</span>
          </div>
          
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={attendanceData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorPercentage" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-800" horizontal={true} vertical={false} />
                <XAxis dataKey="date" className="text-xs font-medium fill-slate-400 dark:fill-slate-500" tickLine={false} axisLine={false} />
                <YAxis domain={[50, 100]} className="text-xs font-medium fill-slate-400 dark:fill-slate-500" tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.85)', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }} 
                  formatter={(value) => [`${value}% Attendance`]} 
                />
                <Area type="monotone" dataKey="percentage" stroke="#2563eb" strokeWidth={2.5} fillOpacity={1} fill="url(#colorPercentage)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Department Bar Chart */}
        <div className="glass-card rounded-2xl p-6 lg:col-span-4">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200">Department Overview</h2>
            <p className="text-xs text-slate-400 dark:text-slate-500">Student registration distribution.</p>
          </div>

          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptData} margin={{ top: 10, right: 0, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-800" horizontal={true} vertical={false} />
                <XAxis dataKey="name" className="text-xs font-semibold fill-slate-400 dark:fill-slate-500" tickLine={false} axisLine={false} tickFormatter={(val) => val.split(' ')[0]} />
                <YAxis className="text-xs font-medium fill-slate-400 dark:fill-slate-500" tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.85)', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }}
                  formatter={(value) => [`${value} Students`]}
                />
                <Bar dataKey="students" fill="#7c3aed" radius={[6, 6, 0, 0]} maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Announcements Panel */}
      <div className="glass-card rounded-2xl p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200">Featured Announcements</h2>
            <p className="text-xs text-slate-400 dark:text-slate-500">Broadcasting notice board updates.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {announcements.map((ann) => (
            <div key={ann.id} className="relative p-5 rounded-xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200/50 dark:border-slate-800 flex flex-col gap-3 group hover:border-primary-400 dark:hover:border-primary-600 transition-all duration-300">
              <div className="flex items-center justify-between">
                <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full ${
                  ann.category === 'Urgent' 
                    ? 'bg-rose-100 text-rose-700 dark:bg-rose-900/20 dark:text-rose-400' 
                    : ann.category === 'Academic' 
                    ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400' 
                    : ann.category === 'Event'
                    ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/20 dark:text-purple-400'
                    : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400'
                }`}>
                  {ann.category}
                </span>
                <span className="text-xs text-slate-400 dark:text-slate-500 font-semibold">{ann.date}</span>
              </div>
              <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200 leading-snug group-hover:text-primary-500 dark:group-hover:text-primary-400 transition-colors duration-300">{ann.title}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-3">{ann.content}</p>
              <div className="mt-auto pt-4 flex items-center justify-between text-[11px] font-semibold text-slate-400 dark:text-slate-500 border-t border-slate-200/40 dark:border-slate-800/40">
                <span>By: {ann.author}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
