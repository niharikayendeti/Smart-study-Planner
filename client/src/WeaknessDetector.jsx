
import { useMemo } from 'react'
import './WeaknessDetector.css'

function WeaknessDetector({ sessions = [] }) {
  const analysis = useMemo(() => {
    const subjects = {}

    sessions.forEach(session => {
      const subject = session.subject || 'General'

      if (!subjects[subject]) {
        subjects[subject] = { total: 0, completed: 0, topics: {} }
      }

      subjects[subject].total++

      if (session.status === 'Completed') {
        subjects[subject].completed++
      }

      const topic = session.topic || 'Untitled Topic'

      if (!subjects[subject].topics[topic]) {
        subjects[subject].topics[topic] = {
          total: 0,
          completed: 0
        }
      }

      subjects[subject].topics[topic].total++

      if (session.status === 'Completed') {
        subjects[subject].topics[topic].completed++
      }
    })

    return Object.entries(subjects).map(([name, data]) => ({
      name,
      total: data.total,
      completed: data.completed,
      progress: Math.round((data.completed / data.total) * 100),
      topics: Object.entries(data.topics).map(([topic, details]) => ({
        topic,
        progress: Math.round(
          (details.completed / details.total) * 100
        )
      }))
    }))
  }, [sessions])

  const weakSubjects = analysis.filter(item => item.progress < 50)

  return (
    <div className="weakness-detector">
      <div className="weakness-heading">
        <h2>📊 Smart Weakness Detector</h2>
        <p>Discover which study areas need more attention.</p>
      </div>

      {analysis.length === 0 ? (
        <div className="weakness-empty">
          <h3>🌱 Start your learning journey!</h3>
          <p>Add study sessions to analyse your progress.</p>
        </div>
      ) : (
        <>
          <div className="weakness-summary">
            <h3>{weakSubjects.length}</h3>
            <p>Subjects needing more attention</p>
          </div>

          {analysis.map(subject => (
            <div className="weakness-card" key={subject.name}>
              <h3>{subject.name}</h3>
              <p>
                Completion: {subject.progress}%
              </p>

              <div className="weakness-progress">
                <div
                  style={{ width: `${subject.progress}%` }}
                />
              </div>

              <h4>Topics</h4>

              {subject.topics.map(topic => (
                <p className="weakness-topic" key={topic.topic}>
                  {topic.topic} — {topic.progress}%
                  {topic.progress < 50 ? ' ⚠️ Needs attention' : ' ✓'}
                </p>
              ))}

              <p className="weakness-recommendation">
                {subject.progress < 50
                  ? '💡 Recommendation: Give this subject more study time.'
                  : '🌟 Good progress! Keep practising.'}
              </p>
            </div>
          ))}
        </>
      )}
    </div>
  )
}

export default WeaknessDetector
