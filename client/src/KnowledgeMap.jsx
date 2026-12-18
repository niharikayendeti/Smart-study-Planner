
import { useMemo } from 'react'
import './KnowledgeMap.css'

function KnowledgeMap({ sessions = [] }) {
  const subjects = useMemo(() => {
    const map = {}

    sessions.forEach(session => {
      const subject = session.subject || 'General'
      const topic = session.topic || 'Untitled Topic'

      if (!map[subject]) map[subject] = []

      if (!map[subject].includes(topic)) {
        map[subject].push(topic)
      }
    })

    return Object.entries(map)
  }, [sessions])

  return (
    <div className="knowledge-map">
      <div className="knowledge-heading">
        <h2>🧠 AI Knowledge Map</h2>
        <p>Explore the connections between your subjects and topics.</p>
      </div>

      {subjects.length === 0 ? (
        <div className="knowledge-empty">
          <h3>🌱 Your knowledge map is waiting!</h3>
          <p>Add study sessions with subjects and topics to build your map.</p>
        </div>
      ) : (
        <div className="knowledge-content">
          {subjects.map(([subject, topics]) => (
            <div className="knowledge-group" key={subject}>
              <div className="knowledge-subject">
                📚 {subject}
              </div>

              <div className="knowledge-connector">↓</div>

              <div className="knowledge-topics">
                {topics.map(topic => (
                  <div className="knowledge-topic" key={topic}>
                    💡 {topic}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default KnowledgeMap
