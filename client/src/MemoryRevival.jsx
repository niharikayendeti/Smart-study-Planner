
import { useEffect, useState } from 'react'
import './MemoryRevival.css'

function MemoryRevival({ sessions, user }) {
  const userKey = user?._id || user?.email || user?.name || 'student'
  const storageKey = `memoryRevival_${userKey}`

  const [revisions, setRevisions] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(storageKey)) || []
    } catch {
      return []
    }
  })

  useEffect(() => {
    const completed = sessions.filter(
      session => session.status === 'Completed'
    )

    setRevisions(previous => {
      const updated = [...previous]

      completed.forEach(session => {
        const exists = updated.some(
          item => item.sessionId === session._id
        )

        if (!exists) {
          const baseDate = new Date(`${session.date}T00:00:00`)

          const intervals = [1, 3, 7, 14]

          intervals.forEach((days, index) => {
            const revisionDate = new Date(baseDate)
            revisionDate.setDate(revisionDate.getDate() + days)

            const dateString = [
              revisionDate.getFullYear(),
              String(revisionDate.getMonth() + 1).padStart(2, '0'),
              String(revisionDate.getDate()).padStart(2, '0')
            ].join('-')

            updated.push({
              id: `${session._id}_${index}`,
              sessionId: session._id,
              subject: session.subject,
              topic: session.topic,
              revisionDate: dateString,
              completed: false
            })
          })
        }
      })

      localStorage.setItem(storageKey, JSON.stringify(updated))
      return updated
    })
  }, [sessions, storageKey])

  const today = new Date()
  const todayString = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0')
  ].join('-')

  const dueRevisions = revisions.filter(
    item => item.revisionDate <= todayString && !item.completed
  )

  const upcomingRevisions = revisions.filter(
    item => item.revisionDate > todayString && !item.completed
  )

  const completedRevisions = revisions.filter(
    item => item.completed
  )

  const toggleRevision = id => {
    setRevisions(previous => {
      const updated = previous.map(item =>
        item.id === id
          ? { ...item, completed: !item.completed }
          : item
      )

      localStorage.setItem(storageKey, JSON.stringify(updated))
      return updated
    })
  }

  const progress = revisions.length
    ? Math.round((completedRevisions.length / revisions.length) * 100)
    : 0

  return (
    <div className="memory-revival">
      <div className="memory-heading">
        <h2>🧠 Memory Revival</h2>
        <p>Revise at the right time. Remember for longer!</p>
      </div>

      <div className="memory-stats">
        <div className="memory-card">
          <h3>{dueRevisions.length}</h3>
          <p>Due Today</p>
        </div>

        <div className="memory-card">
          <h3>{upcomingRevisions.length}</h3>
          <p>Upcoming</p>
        </div>

        <div className="memory-card">
          <h3>{completedRevisions.length}</h3>
          <p>Revisions Completed</p>
        </div>
      </div>

      <div className="memory-section">
        <h3>📈 Revision Progress</h3>
        <h2>{progress}%</h2>

        <div className="memory-progress">
          <div
            className="memory-progress-fill"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="memory-section">
        <h3>🔔 Revise Today</h3>

        {dueRevisions.length === 0 ? (
          <p>No revisions due today. Great job! 🎉</p>
        ) : (
          dueRevisions.map(item => (
            <div className="revision-item" key={item.id}>
              <div>
                <h4>{item.topic}</h4>
                <p>{item.subject}</p>
                <small>Revision date: {item.revisionDate}</small>
              </div>

              <button onClick={() => toggleRevision(item.id)}>
                Mark Revised
              </button>
            </div>
          ))
        )}
      </div>

      <div className="memory-section">
        <h3>📅 Upcoming Revisions</h3>

        {upcomingRevisions.length === 0 ? (
          <p>No upcoming revisions.</p>
        ) : (
          upcomingRevisions.map(item => (
            <div className="revision-item" key={item.id}>
              <div>
                <h4>{item.topic}</h4>
                <p>{item.subject}</p>
                <small>Revise on: {item.revisionDate}</small>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="memory-section">
        <h3>✅ Completed Revisions</h3>

        {completedRevisions.length === 0 ? (
          <p>Your completed revisions will appear here.</p>
        ) : (
          completedRevisions.map(item => (
            <div className="revision-item completed" key={item.id}>
              <div>
                <h4>{item.topic}</h4>
                <p>{item.subject}</p>
              </div>
              <button onClick={() => toggleRevision(item.id)}>
                Undo
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default MemoryRevival
