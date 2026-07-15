import React, { useState, useEffect } from 'react'
import axios from 'axios'
import { RxMagnifyingGlass, RxPlus, RxCross2, RxEyeOpen } from 'react-icons/rx'
import { RiAlertFill } from 'react-icons/ri'
import toast from 'react-hot-toast'

export default function Students() {
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedDept, setSelectedDept] = useState('All')
  const [selectedYear, setSelectedYear] = useState('All')
  const [activeStudent, setActiveStudent] = useState(null)
  
  // Modal for adding a new student
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [newStudent, setNewStudent] = useState({
    name: '',
    email: '',
    roll_no: '',
    department: 'Computer Science',
    year: '1st Year',
    gpa: '',
    attendance: '',
    status: 'Active'
  })

  useEffect(() => {
    fetchStudents()
  }, [])

  async function fetchStudents() {
    try {
      setLoading(true)
      const res = await axios.get('/api/students')
      setStudents(res.data)
    } catch (err) {
      console.error(err)
      toast.error("Failed to load students data.")
    } finally {
      setLoading(false)
    }
  }

  const handleAddStudent = (e) => {
    e.preventDefault()
    
    // Validations
    if (!newStudent.name || !newStudent.email || !newStudent.roll_no || !newStudent.gpa || !newStudent.attendance) {
      toast.error("Please fill in all fields.")
      return
    }

    const gpaFloat = parseFloat(newStudent.gpa)
    const attendanceInt = parseInt(newStudent.attendance)

    if (isNaN(gpaFloat) || gpaFloat < 0 || gpaFloat > 4.0) {
      toast.error("GPA must be between 0.0 and 4.0")
      return
    }

    if (isNaN(attendanceInt) || attendanceInt < 0 || attendanceInt > 100) {
      toast.error("Attendance must be between 0 and 100%")
      return
    }

    // Add to students list (mocking client-side insert as server.py is in-memory for this project)
    const addedStudent = {
      id: students.length + 1,
      name: newStudent.name,
      email: newStudent.email,
      roll_no: newStudent.roll_no,
      department: newStudent.department,
      year: newStudent.year,
      gpa: gpaFloat,
      attendance: attendanceInt,
      status: attendanceInt < 75 ? 'Academic Probation' : 'Active'
    }

    setStudents([addedStudent, ...students])
    toast.success("Student added successfully!")
    setIsAddModalOpen(false)
    setNewStudent({
      name: '',
      email: '',
      roll_no: '',
      department: 'Computer Science',
      year: '1st Year',
      gpa: '',
      attendance: '',
      status: 'Active'
    })
  }

  // Filter lists
  const departments = ['All', 'Computer Science', 'Electrical Engineering', 'Mechanical Engineering', 'Biotechnology', 'Architecture', 'Business Administration']
  const years = ['All', '1st Year', '2nd Year', '3rd Year', '4th Year', '5th Year']

  // Filter students based on search and filters
  const filteredStudents = students.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          s.roll_no.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesDept = selectedDept === 'All' || s.department === selectedDept
    const matchesYear = selectedYear === 'All' || s.year === selectedYear
    return matchesSearch && matchesDept && matchesYear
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
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-800 dark:text-slate-100">Student Directory</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Manage and view active campus student records.</p>
        </div>
        <button 
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary-500 hover:bg-primary-600 text-white font-bold shadow-lg shadow-primary-500/20 transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0"
        >
          <RxPlus className="text-lg" />
          <span>Add Student</span>
        </button>
      </div>

      {/* Filters Board */}
      <div className="glass-card rounded-2xl p-5 flex flex-col md:flex-row gap-4 items-center justify-between">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <RxMagnifyingGlass className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 text-lg" />
          <input
            type="text"
            placeholder="Search by name or roll number..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/40 dark:text-slate-100 transition-all"
          />
        </div>

        {/* Filters dropdowns */}
        <div className="flex gap-4 w-full md:w-auto">
          <div className="flex flex-col gap-1 w-1/2 md:w-48">
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/40 dark:text-slate-100 transition-all"
            >
              {departments.map(dept => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1 w-1/2 md:w-36">
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/40 dark:text-slate-100 transition-all"
            >
              {years.map(y => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Directory Table */}
      <div className="glass-card rounded-2xl overflow-hidden shadow-lg border border-slate-100 dark:border-slate-800/80">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-900/60 border-b border-slate-100 dark:border-slate-800 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                <th className="px-6 py-4">Student</th>
                <th className="px-6 py-4">Roll Number</th>
                <th className="px-6 py-4">Department & Year</th>
                <th className="px-6 py-4">GPA</th>
                <th className="px-6 py-4">Attendance</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {filteredStudents.length > 0 ? (
                filteredStudents.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/20 transition-all duration-200">
                    <td className="px-6 py-4.5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-primary-400/20 to-secondary-400/20 flex items-center justify-center text-primary-600 dark:text-primary-400 font-bold text-sm">
                          {s.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div className="flex flex-col">
                          <span className="font-semibold text-sm text-slate-800 dark:text-slate-200">{s.name}</span>
                          <span className="text-xs text-slate-400 dark:text-slate-500">{s.email}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4.5 text-sm font-semibold text-slate-600 dark:text-slate-400">{s.roll_no}</td>
                    <td className="px-6 py-4.5 text-sm">
                      <div className="flex flex-col">
                        <span className="text-slate-700 dark:text-slate-300 font-medium">{s.department}</span>
                        <span className="text-xs text-slate-400 dark:text-slate-500">{s.year}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4.5">
                      <span className={`text-sm font-bold ${s.gpa >= 3.5 ? 'text-emerald-500' : s.gpa < 3.0 ? 'text-rose-500' : 'text-slate-700 dark:text-slate-300'}`}>
                        {s.gpa.toFixed(2)}
                      </span>
                    </td>
                    <td className="px-6 py-4.5">
                      <div className="flex items-center gap-2">
                        <div className="w-16 bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full ${s.attendance < 75 ? 'bg-rose-500' : s.attendance < 85 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                            style={{ width: `${s.attendance}%` }}
                          ></div>
                        </div>
                        <span className={`text-xs font-bold ${s.attendance < 75 ? 'text-rose-500' : 'text-slate-600 dark:text-slate-400'}`}>{s.attendance}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4.5 text-sm">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
                        s.status === 'Active' 
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400' 
                          : 'bg-rose-50 text-rose-700 dark:bg-rose-950/20 dark:text-rose-400'
                      }`}>
                        {s.status === 'Active' ? null : <RiAlertFill className="text-sm" />}
                        {s.status}
                      </span>
                    </td>
                    <td className="px-6 py-4.5 text-center">
                      <button 
                        onClick={() => setActiveStudent(s)}
                        className="p-2 rounded-lg bg-slate-100 hover:bg-primary-100 dark:bg-slate-800 dark:hover:bg-primary-950/40 text-slate-500 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                      >
                        <RxEyeOpen className="text-lg" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="text-center py-10 text-slate-400 dark:text-slate-500 text-sm font-semibold">
                    No students match the current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Student Details Slide-over Panel */}
      {activeStudent && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex justify-end transition-opacity duration-300">
          <div className="w-full max-w-md h-full bg-white dark:bg-slate-950 shadow-2xl flex flex-col p-8 animate-slide-in relative border-l border-slate-200 dark:border-slate-800">
            <button 
              onClick={() => setActiveStudent(null)}
              className="absolute right-6 top-6 p-2 rounded-xl bg-slate-100 dark:bg-slate-900 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-all"
            >
              <RxCross2 className="text-xl" />
            </button>

            <div className="flex flex-col gap-6 items-center mt-6 text-center">
              <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-primary-400 to-secondary-400 flex items-center justify-center text-white font-bold text-3xl shadow-xl shadow-primary-500/25">
                {activeStudent.name.split(' ').map(n => n[0]).join('')}
              </div>
              <div>
                <h2 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100">{activeStudent.name}</h2>
                <span className="text-sm font-medium text-slate-400 dark:text-slate-500">{activeStudent.roll_no}</span>
              </div>
            </div>

            <div className="flex flex-col gap-5 mt-8 border-t border-b border-slate-100 dark:border-slate-800/80 py-6">
              <div className="flex justify-between items-center text-sm">
                <span className="text-slate-400 dark:text-slate-500 font-semibold">Email</span>
                <span className="text-slate-700 dark:text-slate-200 font-bold">{activeStudent.email}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-slate-400 dark:text-slate-500 font-semibold">Department</span>
                <span className="text-slate-700 dark:text-slate-200 font-bold">{activeStudent.department}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-slate-400 dark:text-slate-500 font-semibold">Year</span>
                <span className="text-slate-700 dark:text-slate-200 font-bold">{activeStudent.year}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-slate-400 dark:text-slate-500 font-semibold">GPA Score</span>
                <span className="text-slate-800 dark:text-slate-100 font-black text-base">{activeStudent.gpa.toFixed(2)} / 4.00</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-slate-400 dark:text-slate-500 font-semibold">Attendance</span>
                <span className={`font-black text-base ${activeStudent.attendance < 75 ? 'text-rose-500' : 'text-slate-800 dark:text-slate-100'}`}>
                  {activeStudent.attendance}%
                </span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-slate-400 dark:text-slate-500 font-semibold">Status</span>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                  activeStudent.status === 'Active' 
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400' 
                    : 'bg-rose-100 text-rose-700 dark:bg-rose-950/20 dark:text-rose-400'
                }`}>
                  {activeStudent.status}
                </span>
              </div>
            </div>

            {/* Performance Warning Card */}
            {activeStudent.attendance < 75 && (
              <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/10 border border-rose-200/50 dark:border-rose-900/30 flex gap-3 mt-6">
                <RiAlertFill className="text-rose-500 text-xl shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-xs text-rose-800 dark:text-rose-400">Attendance Warning</h4>
                  <p className="text-[11px] text-rose-600 dark:text-rose-500 mt-1">This student has dropped below the minimum required attendance threshold of 75%. An academic notification has been sent.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Add Student Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white dark:bg-slate-950 rounded-2xl shadow-2xl p-8 border border-slate-100 dark:border-slate-800 relative animate-scale-up">
            <button 
              onClick={() => setIsAddModalOpen(false)}
              className="absolute right-6 top-6 p-2 rounded-xl bg-slate-100 dark:bg-slate-900 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-all"
            >
              <RxCross2 className="text-xl" />
            </button>
            <h2 className="text-xl font-black text-slate-800 dark:text-slate-100 mb-6">Register New Student</h2>
            
            <form onSubmit={handleAddStudent} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase">Full Name</label>
                <input
                  type="text"
                  placeholder="e.g. Aria Chen"
                  value={newStudent.name}
                  onChange={(e) => setNewStudent({...newStudent, name: e.target.value})}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/40 dark:text-slate-100"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase">Email Address</label>
                <input
                  type="email"
                  placeholder="e.g. aria.chen@univ.edu"
                  value={newStudent.email}
                  onChange={(e) => setNewStudent({...newStudent, email: e.target.value})}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/40 dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase">Roll Number</label>
                  <input
                    type="text"
                    placeholder="e.g. CS2023-042"
                    value={newStudent.roll_no}
                    onChange={(e) => setNewStudent({...newStudent, roll_no: e.target.value})}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/40 dark:text-slate-100"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase">Department</label>
                  <select
                    value={newStudent.department}
                    onChange={(e) => setNewStudent({...newStudent, department: e.target.value})}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/40 dark:text-slate-100"
                  >
                    {departments.filter(d => d !== 'All').map(dept => (
                      <option key={dept} value={dept}>{dept}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase">Year</label>
                  <select
                    value={newStudent.year}
                    onChange={(e) => setNewStudent({...newStudent, year: e.target.value})}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/40 dark:text-slate-100"
                  >
                    {years.filter(y => y !== 'All').map(y => (
                      <option key={y} value={y}>{y}</option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase">GPA Score</label>
                  <input
                    type="text"
                    placeholder="e.g. 3.92"
                    value={newStudent.gpa}
                    onChange={(e) => setNewStudent({...newStudent, gpa: e.target.value})}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/40 dark:text-slate-100"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase">Attendance (%)</label>
                  <input
                    type="text"
                    placeholder="e.g. 94"
                    value={newStudent.attendance}
                    onChange={(e) => setNewStudent({...newStudent, attendance: e.target.value})}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/40 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-primary-500 hover:bg-primary-600 text-white font-bold shadow-lg shadow-primary-500/20 transition-all"
                >
                  Add Student
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
