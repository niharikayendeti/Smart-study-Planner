
import { useState, useEffect } from 'react'
import { jsPDF } from 'jspdf'
import Auth from './Auth'
import StudyLibrary from './StudyLibrary'
import StudyQuest from './StudyQuest'
import MemoryRevival from './MemoryRevival'
import KnowledgeMap from './KnowledgeMap'
import WeaknessDetector from './WeaknessDetector'

import './App.css'

const API_URL = 'https://smart-study-planner-ypeo.onrender.com/api/sessions'

function App() {
  const [user, setUser] = useState(() => {
    const savedUser = sessionStorage.getItem('user')
    return savedUser ? JSON.parse(savedUser) : null
  })

  const [sessions, setSessions] = useState([])
  const [subject, setSubject] = useState('')
  const [topic, setTopic] = useState('')
  const [date, setDate] = useState('')
  const [duration, setDuration] = useState('')
  const [reminder, setReminder] = useState('')
  const [editingId, setEditingId] = useState(null)

  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('All')
  const [darkMode, setDarkMode] = useState(false)
  const [activeSlide, setActiveSlide] = useState(0)
  const [dailyGoal, setDailyGoal] = useState(120)

  const totalSlides = 5

  // Carousel navigation
  const nextSlide = () => {
    setActiveSlide(prev =>
      prev === totalSlides - 1 ? 0 : prev + 1
    )
  }

  const previousSlide = () => {
    setActiveSlide(prev =>
      prev === 0 ? totalSlides - 1 : prev - 1
    )
  }

  // Load sessions from MongoDB
  useEffect(() => {
    if (!user) return

    const fetchSessions = async () => {
      try {
        const response = await fetch(API_URL, {
          headers: {
            Authorization: `Bearer ${sessionStorage.getItem('token')}`
          }
        })

        if (!response.ok) {
          throw new Error('Failed to fetch sessions')
        }

        const data = await response.json()
        setSessions(data)

      } catch (error) {
        console.error('Error loading sessions:', error)
      }
    }

    fetchSessions()
  }, [user])

  // Add or update session
  const addSession = async (e) => {
    e.preventDefault()

    const sessionData = {
      subject,
      topic,
      date,
      duration: Number(duration),
      reminder,
      status: editingId !== null
        ? sessions.find(s => s._id === editingId)?.status || 'Pending'
        : 'Pending'
    }

    try {
      const isEditing = editingId !== null

      const response = await fetch(
        isEditing ? `${API_URL}/${editingId}` : API_URL,
        {
          method: isEditing ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${sessionStorage.getItem('token')}`
          },
          body: JSON.stringify(sessionData)
        }
      )

      if (!response.ok) {
        throw new Error('Failed to save session')
      }

      const savedSession = await response.json()

      if (isEditing) {
        setSessions(prev =>
          prev.map(session =>
            session._id === editingId ? savedSession : session
          )
        )
      } else {
        setSessions(prev => [...prev, savedSession])
      }

      cancelEdit()
      alert(isEditing ? 'Session updated successfully!' : 'Session added successfully!')

    } catch (error) {
      console.error('Error saving session:', error)
      alert('Unable to save session. Please try again.')
    }
  }

  // Edit session
  const editSession = (id) => {
    const session = sessions.find(s => s._id === id)

    if (!session) return

    setSubject(session.subject)
    setTopic(session.topic)
    setDate(session.date)
    setDuration(String(session.duration))
    setReminder(session.reminder)
    setEditingId(id)

    setActiveSlide(1)
  }

  // Cancel editing
  const cancelEdit = () => {
    setEditingId(null)
    setSubject('')
    setTopic('')
    setDate('')
    setDuration('')
    setReminder('')
  }

  // Delete session
  const deleteSession = async (id) => {
    if (!window.confirm('Are you sure you want to delete this session?')) {
      return
    }

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${sessionStorage.getItem('token')}`
        }
      })

      if (!response.ok) {
        throw new Error('Failed to delete session')
      }

      setSessions(prev =>
        prev.filter(session => session._id !== id)
      )

      if (editingId === id) {
        cancelEdit()
      }

    } catch (error) {
      console.error('Error deleting session:', error)
      alert('Unable to delete session.')
    }
  }

  // Toggle Pending / Completed
  const toggleStatus = async (id) => {
    const session = sessions.find(s => s._id === id)

    if (!session) return

    const updatedData = {
      ...session,
      status: session.status === 'Pending' ? 'Completed' : 'Pending'
    }

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessionStorage.getItem('token')}`
        },
        body: JSON.stringify(updatedData)
      })

      if (!response.ok) {
        throw new Error('Failed to update status')
      }

      const savedSession = await response.json()

      setSessions(prev =>
        prev.map(s => s._id === id ? savedSession : s)
      )

    } catch (error) {
      console.error('Error updating status:', error)
      alert('Unable to update status.')
    }
  }

  // Logout
  const handleLogout = () => {
    sessionStorage.removeItem('token')
    sessionStorage.removeItem('user')
    setUser(null)
    setSessions([])
  }

  // Local date helper
  const formatDate = (dateObject) => {
    const year = dateObject.getFullYear()
    const month = String(dateObject.getMonth() + 1).padStart(2, '0')
    const day = String(dateObject.getDate()).padStart(2, '0')

    return `${year}-${month}-${day}`
  }

  const today = formatDate(new Date())

  // Completed sessions
  const completedCount = sessions.filter(
    session => session.status === 'Completed'
  ).length

  const totalCompleted = completedCount

  const totalPending = sessions.filter(
    session => session.status === 'Pending'
  ).length

  // Overall progress
  const progress = sessions.length === 0
    ? 0
    : Math.round((completedCount / sessions.length) * 100)

  // Today's sessions
  const todaysSessions = sessions.filter(
    session => session.date === today
  )

  const todayStudyMinutes = todaysSessions.reduce(
    (total, session) => total + Number(session.duration || 0),
    0
  )

  // Total study minutes
  const totalStudyMinutes = sessions.reduce(
    (total, session) => total + Number(session.duration || 0),
    0
  )

  // Daily goal progress
  const dailyGoalProgress = Math.min(
    Math.round((todayStudyMinutes / Math.max(dailyGoal, 1)) * 100),
    100
  )

  // Weekly study report
  const currentDate = new Date()
  const dayOfWeek = currentDate.getDay()
  const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek

  const monday = new Date(currentDate)
  monday.setDate(currentDate.getDate() + mondayOffset)
  monday.setHours(0, 0, 0, 0)

  const weekDays = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday'
  ]

  const weeklyData = weekDays.map((day, index) => {
    const dayDate = new Date(monday)
    dayDate.setDate(monday.getDate() + index)

    const dateString = formatDate(dayDate)

    const minutes = sessions
      .filter(session => session.date === dateString)
      .reduce((total, session) => total + Number(session.duration || 0), 0)

    return { day, minutes }
  })

  const weeklyTotal = weeklyData.reduce(
    (total, item) => total + item.minutes,
    0
  )

  const mostProductiveDay = weeklyData.reduce(
    (best, item) => item.minutes > best.minutes ? item : best,
    { day: 'None', minutes: 0 }
  )

  // Subject-wise analytics
  const subjectStats = Object.values(
    sessions.reduce((result, session) => {
      if (!result[session.subject]) {
        result[session.subject] = {
          subject: session.subject,
          minutes: 0
        }
      }

      result[session.subject].minutes += Number(session.duration || 0)

      return result
    }, {})
  )

  // Completion rate
  const completionRate = sessions.length === 0
    ? 0
    : Math.round((totalCompleted / sessions.length) * 100)

  // Search and filter
  const filteredSessions = sessions.filter(session => {
    const matchesSearch =
      session.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
      session.topic.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus =
      filterStatus === 'All' || session.status === filterStatus

    return matchesSearch && matchesStatus
  })

  // Reminder status
  const getReminderStatus = (session) => {
    if (session.status === 'Completed') {
      return 'Completed'
    }

    const reminderDate = new Date(
      `${session.date}T${session.reminder}`
    )

    const difference = reminderDate - new Date()

    if (difference < 0) return 'Overdue'

    if (difference <= 15 * 60 * 1000) {
      return 'Due Now'
    }

    return 'Upcoming'
  }

  // Export CSV
  const exportReport = () => {
    const headers = [
      'Subject',
      'Topic',
      'Date',
      'Duration',
      'Reminder',
      'Status'
    ]

    const rows = sessions.map(session => [
      session.subject,
      session.topic,
      session.date,
      session.duration,
      session.reminder,
      session.status
    ])

    const csvContent = [
      headers,
      ...rows
    ].map(row =>
      row.map(value =>
        `"${String(value ?? '').replace(/"/g, '""')}"`
      ).join(',')
    ).join('\n')

    const blob = new Blob([csvContent], {
      type: 'text/csv;charset=utf-8;'
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = 'study-report.csv'
    link.click()

    URL.revokeObjectURL(url)
  }

  // Export PDF
  const exportPDF = () => {
    const doc = new jsPDF()

    doc.setFontSize(20)
    doc.text('Smart Study Planner Report', 20, 20)

    doc.setFontSize(12)
    doc.text(`Total Sessions: ${sessions.length}`, 20, 40)
    doc.text(`Completed Sessions: ${totalCompleted}`, 20, 50)
    doc.text(`Pending Sessions: ${totalPending}`, 20, 60)
    doc.text(`Total Study Minutes: ${totalStudyMinutes}`, 20, 70)

    doc.text('Subject-wise Study Details:', 20, 90)

    let y = 105

    subjectStats.forEach(item => {
      if (y > 270) {
        doc.addPage()
        y = 20
      }

      doc.text(`${item.subject}: ${item.minutes} minutes`, 20, y)
      y += 10
    })

    doc.save('Smart-Study-Report.pdf')
  }

  // Authentication
  if (!user) {
    return <Auth onLogin={setUser} />
  }

  return (
    <div className={darkMode ? 'app dark-mode' : 'app'}>

      {/* Header */}
      <header>
        <h1>Smart Study Planner ✨</h1>

        <p>Welcome, {user.name}!</p>
        <p>Plan your studies. Track your progress.</p>

        <div className="header-buttons">
          <button onClick={handleLogout}>
            Logout
          </button>

          <button onClick={() => setDarkMode(!darkMode)}>
            {darkMode ? '☀️ Light Mode' : '🌙 Dark Mode'}
          </button>

          <button onClick={exportReport}>
            📥 Export Study Report
          </button>

          <button onClick={exportPDF}>
            📄 Download PDF Report
          </button>
        </div>
      </header>

      {/* Carousel Navigation */}
      <div className="carousel-nav">

        <button
          className={activeSlide === 0 ? 'active' : ''}
          onClick={() => setActiveSlide(0)}
        >
          🏠 Home
        </button>

        <button
          className={activeSlide === 1 ? 'active' : ''}
          onClick={() => setActiveSlide(1)}
        >
          📚 Study Planner
        </button>

        <button
          className={activeSlide === 2 ? 'active' : ''}
          onClick={() => setActiveSlide(2)}
        >
          📊 Analytics
        </button>

        <button
          className={activeSlide === 3 ? 'active' : ''}
          onClick={() => setActiveSlide(3)}
        >
          📖 Study Library
        </button>

        <button
          className={activeSlide === 4 ? 'active' : ''}
          onClick={() => setActiveSlide(4)}
        >
          🚀 Smart Learning Zone
        </button>

      </div>

      {/* Horizontal Carousel */}
      <div className="carousel-viewport">

        <div
          className="carousel-track"
          style={{
            transform: `translateX(-${activeSlide * 100}%)`
          }}
        >

          {/* SLIDE 1: HOME */}
          <div className="carousel-slide">

            <h2>🏠 Welcome to Your Dashboard</h2>
            <p>Your study performance at a glance.</p>

            <div className="dashboard">

              <div className="card">
                <h3>Total Sessions</h3>
                <h2>{sessions.length}</h2>
              </div>

              <div className="card">
                <h3>Completed</h3>
                <h2>{totalCompleted}</h2>
              </div>

              <div className="card">
                <h3>Pending</h3>
                <h2>{totalPending}</h2>
              </div>

            </div>

            <div className="study-section">
              <h2>📈 Overall Study Progress</h2>

              <h3>{progress}% Completed</h3>

              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>

              <p>
                {completedCount} of {sessions.length} sessions completed
              </p>
            </div>

            <div className="study-section">
              <h2>⏱️ Total Study Minutes</h2>
              <h2>{totalStudyMinutes} minutes</h2>
            </div>

            <div className="study-section">
              <h2>📅 Today's Sessions</h2>

              {todaysSessions.length === 0 ? (
                <p>No study sessions scheduled for today.</p>
              ) : (
                todaysSessions.map(session => (
                  <div className="session-card" key={session._id}>
                    <h3>{session.subject}</h3>
                    <p>Topic: {session.topic}</p>
                    <p>Duration: {session.duration} minutes</p>
                    <p>Status: {session.status}</p>
                  </div>
                ))
              )}
            </div>

          </div>

          {/* SLIDE 2: STUDY PLANNER */}
          <div className="carousel-slide">

            <h2>📚 Study Planner</h2>
            <p>Organize your study sessions easily.</p>

            {/* Add / Edit Session */}
            <div className="study-section">

              <h2>
                {editingId !== null
                  ? 'Edit Study Session'
                  : 'Add Study Session'}
              </h2>

              <form onSubmit={addSession}>

                <input
                  type="text"
                  placeholder="Subject"
                  value={subject}
                  onChange={e => setSubject(e.target.value)}
                  required
                />

                <input
                  type="text"
                  placeholder="Topic"
                  value={topic}
                  onChange={e => setTopic(e.target.value)}
                  required
                />

                <input
                  type="date"
                  value={date}
                  onChange={e => setDate(e.target.value)}
                  required
                />

                <input
                  type="number"
                  placeholder="Duration in minutes"
                  min="1"
                  value={duration}
                  onChange={e => setDuration(e.target.value)}
                  required
                />

                <input
                  type="time"
                  value={reminder}
                  onChange={e => setReminder(e.target.value)}
                  required
                />

                <button type="submit">
                  {editingId !== null
                    ? 'Update Session'
                    : 'Add Session'}
                </button>

                {editingId !== null && (
                  <button type="button" onClick={cancelEdit}>
                    Cancel
                  </button>
                )}

              </form>
            </div>

            {/* All Study Sessions */}
            <div className="study-section">

              <h2>My Study Sessions</h2>

              <input
                type="text"
                placeholder="Search by subject or topic..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />

              <select
                value={filterStatus}
                onChange={e => setFilterStatus(e.target.value)}
              >
                <option value="All">All Sessions</option>
                <option value="Pending">Pending</option>
                <option value="Completed">Completed</option>
              </select>

              {filteredSessions.length === 0 ? (
                <p>No matching study sessions found.</p>
              ) : (
                filteredSessions.map(session => (
                  <div className="session-card" key={session._id}>

                    <h3>{session.subject}</h3>

                    <p>Topic: {session.topic}</p>
                    <p>Date: {session.date}</p>
                    <p>Duration: {session.duration} minutes</p>
                    <p>Reminder: {session.reminder}</p>
                    <p>Status: {session.status}</p>
                    <p>Reminder Status: {getReminderStatus(session)}</p>

                    <button onClick={() => toggleStatus(session._id)}>
                      {session.status === 'Pending'
                        ? 'Mark Completed'
                        : 'Mark Pending'}
                    </button>

                    <button onClick={() => editSession(session._id)}>
                      Edit
                    </button>

                    <button onClick={() => deleteSession(session._id)}>
                      Delete
                    </button>

                  </div>
                ))
              )}

            </div>

          </div>

          {/* SLIDE 3: ANALYTICS */}
          <div className="carousel-slide">

            <h2>📊 Study Analytics</h2>
            <p>Understand your study habits and improve every day.</p>

            {/* Weekly Study Report */}
            <div className="study-section">

              <h2>Weekly Study Report</h2>

              <h3>Total Weekly Study Time: {weeklyTotal} minutes</h3>

              <h3>Most Productive Day: {mostProductiveDay.day}</h3>

              {weeklyData.map(item => (
                <div key={item.day} className="weekly-day">

                  <p>{item.day}: {item.minutes} minutes</p>

                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${
                          (item.minutes /
                            Math.max(...weeklyData.map(d => d.minutes), 1)) * 100
                        }%`
                      }}
                    ></div>
                  </div>

                </div>
              ))}

            </div>

            {/* Daily Study Goal */}
            <div className="study-section">

              <h2>🎯 Daily Study Goal</h2>

              <label>Set your daily goal (minutes):</label>

              <input
                type="number"
                min="1"
                value={dailyGoal}
                onChange={e =>
                  setDailyGoal(Math.max(1, Number(e.target.value)))
                }
              />

              <h3>
                {todayStudyMinutes} / {dailyGoal} minutes
              </h3>

              <h3>{dailyGoalProgress}% Completed</h3>

              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${dailyGoalProgress}%` }}
                ></div>
              </div>

              {todayStudyMinutes >= dailyGoal && (
                <p>🎉 Congratulations! Daily goal achieved!</p>
              )}

            </div>

            {/* Analytics Dashboard */}
            <div className="study-section">

              <h2>Study Analytics Dashboard</h2>

              <div className="dashboard">

                <div className="card">
                  <h3>Completed Sessions</h3>
                  <h2>{totalCompleted}</h2>
                </div>

                <div className="card">
                  <h3>Pending Sessions</h3>
                  <h2>{totalPending}</h2>
                </div>

              </div>

              <h3>Session Completion Chart</h3>

              <div className="completion-chart">

                <div className="chart-bar">
                  <div
                    className="chart-completed"
                    style={{ width: `${completionRate}%` }}
                  ></div>
                </div>

                <p>Completed: {completionRate}%</p>
                <p>Pending: {100 - completionRate}%</p>

              </div>

              <h3>Subject-wise Study Time</h3>

              {subjectStats.length === 0 ? (
                <p>No subject data available yet.</p>
              ) : (
                subjectStats.map(item => (
                  <div key={item.subject} className="weekly-day">

                    <p>
                      {item.subject}: {item.minutes} minutes
                    </p>

                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${
                            (item.minutes /
                              Math.max(...subjectStats.map(s => s.minutes), 1)) * 100
                          }%`
                        }}
                      ></div>
                    </div>

                  </div>
                ))
              )}

            </div>

            <div className="study-section">
              <h2>✨ More Features Coming Soon!</h2>
              <p>We're preparing more study tools for you.</p>
            </div>

          </div>

          {/* SLIDE 4: STUDY LIBRARY */}
          <div className="carousel-slide">
            <StudyLibrary />
          </div>

          {/* SLIDE 5: SMART LEARNING ZONE */}
          <div className="carousel-slide">
  <StudyQuest sessions={sessions} user={user} />
  <MemoryRevival sessions={sessions} user={user} />
  <KnowledgeMap sessions={sessions} />
  <WeaknessDetector sessions={sessions} />
</div>
        </div>
      </div>

      {/* Carousel Controls */}
      <div className="carousel-controls">

        <button
          onClick={previousSlide}
          disabled={activeSlide === 0}
        >
          ❮ Previous
        </button>

        <span className="carousel-indicator">
          {activeSlide + 1} / {totalSlides}
        </span>

        <button
          onClick={nextSlide}
          disabled={activeSlide === totalSlides - 1}
        >
          Next ❯
        </button>

      </div>

    </div>
  )
}

export default App
