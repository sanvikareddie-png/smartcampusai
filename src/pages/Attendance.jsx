import React, { useState, useEffect } from 'react'
import axios from 'axios'
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import { RxCalendar, RxPerson, RxCheck, RxCross2, RxSymbol } from 'react-icons/rx'
import toast from 'react-hot-toast'

export default function Attendance() {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeCourse, setActiveCourse] = useState(null)
  
  // Simulator State
  const [simulationStudents, setSimulationStudents] = useState([
    { id: 101, name: "Aria Chen", roll: "CS2023-042", present: true },
    { id: 102, name: "Devin Joshi", roll: "CS2023-013", present: true },
    { id: 103, name: "Tariq Mahmood", roll: "CS2022-099", present: true },
    { id: 104, name: "Sarah Jenkins", roll: "BIO2025-055", present: true },
    { id: 105, name: "Marcus Vance", roll: "EE2022-115", present: true }
  ])
  const [isSimulating, setIsSimulating] = useState(false)

  useEffect(() => {
    fetchAttendance()
  }, [])

  async function fetchAttendance() {
    try {
      setLoading(true)
      const res = await axios.get('/api/attendance')
      setCourses(res.data)
      if (res.data.length > 0) {
        setActiveCourse(res.data[0])
      }
    } catch (err) {
      console.error(err)
      toast.error("Failed to load attendance registry.")
    } finally {
      setLoading(false)
    }
  }

  const toggleStudentStatus = (id) => {
    setSimulationStudents(simulationStudents.map(student => 
      student.id === id ? { ...student, present: !student.present } : student
    ))
  }

  const handleSimulateSubmit = () => {
    if (!activeCourse) return

    const presentCount = simulationStudents.filter(s => s.present).length
    const totalCount = simulationStudents.length
    const todayStr = new Date().toISOString().split('T')[0]

    // Create new attendance record
    const updatedHistory = [
      ...activeCourse.history,
      { date: todayStr, present: presentCount, total: totalCount }
    ]

    const updatedPresentPct = Math.round(
      (updatedHistory.reduce((sum, h) => sum + h.present, 0) / 
       updatedHistory.reduce((sum, h) => sum + h.total, 0)) * 100
    )

    const updatedCourse = {
      ...activeCourse,
      present_pct: updatedPresentPct,
      history: updatedHistory
    }

    // Update in list
    setCourses(courses.map(c => c.id === activeCourse.id ? updatedCourse : c))
    setActiveCourse(updatedCourse)
    setIsSimulating(false)
    toast.success(`Attendance session logged for ${todayStr}!`)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    )
  }

  // Format active course history data for Recharts BarChart
  const chartData = activeCourse ? activeCourse.history.map(h => ({
    date: new Date(h.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    present: h.present,
    absent: h.total - h.present,
    percentage: Math.round((h.present / h.total) * 100)
  })) : []

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-800 dark:text-slate-100">Attendance Manager</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Track course attendance frequencies and log classroom roll calls.</p>
        </div>
        
        {activeCourse && (
          <button
            onClick={() => setIsSimulating(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-tr from-secondary-500 to-primary-500 hover:from-secondary-600 hover:to-primary-600 text-white font-bold shadow-lg shadow-secondary-500/20 transition-all duration-300 transform hover:-translate-y-0.5"
          >
            <RxSymbol className="text-lg animate-spin-slow" />
            <span>Mark Attendance</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Side: Course List */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <h2 className="text-sm font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Active Courses</h2>
          <div className="flex flex-col gap-3">
            {courses.map((course) => (
              <button
                key={course.id}
                onClick={() => setActiveCourse(course)}
                className={`w-full text-left p-5 rounded-2xl border transition-all duration-300 flex flex-col gap-2.5 group ${
                  activeCourse?.id === course.id
                    ? 'bg-white dark:bg-slate-900 border-primary-500 shadow-md shadow-primary-500/5'
                    : 'glass-card border-slate-100 dark:border-slate-800/80 hover:border-slate-200 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-200 leading-snug group-hover:text-primary-500 dark:group-hover:text-primary-400 transition-colors">
                      {course.course}
                    </h3>
                    <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500">{course.code}</span>
                  </div>
                  <span className={`text-xs font-black px-2.5 py-0.5 rounded-full ${
                    course.present_pct >= 90 
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400' 
                      : course.present_pct < 85 
                      ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/20 dark:text-rose-400'
                      : 'bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400'
                  }`}>
                    {course.present_pct}%
                  </span>
                </div>
                <div className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 pt-2 border-t border-slate-100 dark:border-slate-800/40">
                  Instructor: <span className="text-slate-600 dark:text-slate-300 font-bold">{course.instructor}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right Side: Course Details & History Chart */}
        {activeCourse && (
          <div className="lg:col-span-8 flex flex-col gap-6">
            {/* Chart Panel */}
            <div className="glass-card rounded-2xl p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200">Attendance Logs - {activeCourse.course}</h2>
                  <p className="text-xs text-slate-400 dark:text-slate-500">Attendance percentages compiled by dates.</p>
                </div>
                <span className="text-xs font-black bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-3 py-1 rounded-full">{activeCourse.code}</span>
              </div>

              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 0, left: -25, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-800" horizontal={true} vertical={false} />
                    <XAxis dataKey="date" className="text-xs font-semibold fill-slate-400 dark:fill-slate-500" tickLine={false} axisLine={false} />
                    <YAxis domain={[0, 100]} className="text-xs font-medium fill-slate-400 dark:fill-slate-500" tickLine={false} axisLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.85)', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }}
                      formatter={(value, name) => [
                        name === 'percentage' ? `${value}% Attendance` : `${value} students`,
                        name === 'percentage' ? 'Attendance Rate' : name.toUpperCase()
                      ]}
                    />
                    <Bar dataKey="percentage" fill="#2563eb" radius={[6, 6, 0, 0]} maxBarSize={45} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Attendance Registry Table */}
            <div className="glass-card rounded-2xl overflow-hidden">
              <div className="px-6 py-4.5 border-b border-slate-100 dark:border-slate-800/80">
                <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200">Session Records</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-900/60 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                      <th className="px-6 py-3.5">Session Date</th>
                      <th className="px-6 py-3.5 text-center">Present Students</th>
                      <th className="px-6 py-3.5 text-center">Absent Students</th>
                      <th className="px-6 py-3.5 text-right">Attendance Rate</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                    {activeCourse.history.slice().reverse().map((record, index) => {
                      const rate = Math.round((record.present / record.total) * 100)
                      return (
                        <tr key={index} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/20 transition-all duration-200">
                          <td className="px-6 py-4 text-sm font-semibold text-slate-700 dark:text-slate-300">
                            {new Date(record.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                          </td>
                          <td className="px-6 py-4 text-sm font-bold text-emerald-500 text-center">{record.present} / {record.total}</td>
                          <td className="px-6 py-4 text-sm font-bold text-rose-500 text-center">{record.total - record.present}</td>
                          <td className="px-6 py-4 text-right">
                            <span className={`text-sm font-black ${rate >= 90 ? 'text-emerald-500' : rate < 80 ? 'text-rose-500' : 'text-slate-800 dark:text-slate-200'}`}>
                              {rate}%
                            </span>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Simulator Modal */}
      {isSimulating && activeCourse && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white dark:bg-slate-950 rounded-2xl shadow-2xl p-8 border border-slate-100 dark:border-slate-800 relative animate-scale-up">
            <button 
              onClick={() => setIsSimulating(false)}
              className="absolute right-6 top-6 p-2 rounded-xl bg-slate-100 dark:bg-slate-900 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-all"
            >
              <RxCross2 className="text-xl" />
            </button>
            
            <div className="mb-6">
              <h2 className="text-xl font-black text-slate-800 dark:text-slate-100">Roll Call Simulator</h2>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Mark student attendance for course <strong>{activeCourse.course}</strong>.</p>
            </div>

            <div className="flex flex-col gap-3.5 max-h-60 overflow-y-auto pr-1 mb-6">
              {simulationStudents.map(student => (
                <div key={student.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/40 dark:border-slate-800/40">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-xs font-bold text-slate-500">
                      {student.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div className="flex flex-col">
                      <span className="font-bold text-xs text-slate-700 dark:text-slate-200">{student.name}</span>
                      <span className="text-[10px] text-slate-400 dark:text-slate-500">{student.roll}</span>
                    </div>
                  </div>
                  
                  <button
                    onClick={() => toggleStudentStatus(student.id)}
                    className={`flex items-center justify-center w-8 h-8 rounded-xl border transition-all duration-300 ${
                      student.present 
                        ? 'bg-emerald-500 border-emerald-500 text-white shadow-md shadow-emerald-500/20' 
                        : 'bg-rose-500 border-rose-500 text-white shadow-md shadow-rose-500/20'
                    }`}
                  >
                    {student.present ? <RxCheck className="text-lg" /> : <RxCross2 className="text-base" />}
                  </button>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-850">
              <button
                onClick={() => setIsSimulating(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleSimulateSubmit}
                className="px-5 py-2 rounded-xl bg-primary-500 hover:bg-primary-600 text-white font-bold shadow-lg shadow-primary-500/20 transition-all"
              >
                Submit Session
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
