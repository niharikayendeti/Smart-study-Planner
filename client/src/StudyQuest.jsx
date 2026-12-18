
import { useEffect, useState } from 'react'
import './StudyQuest.css'

function StudyQuest({ sessions, user }) {
  const userKey = user?._id || user?.email || user?.name || 'student'
  const storageKey = `studyQuest_${userKey}`

  const [earnedIds, setEarnedIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(storageKey)) || []
    } catch {
      return []
    }
  })

  useEffect(() => {
    const completedIds = sessions
      .filter(session => session.status === 'Completed')
      .map(session => session._id)

    const newIds = completedIds.filter(
      id => !earnedIds.includes(id)
    )

    if (newIds.length > 0) {
      const updatedIds = [...earnedIds, ...newIds]
      setEarnedIds(updatedIds)
      localStorage.setItem(storageKey, JSON.stringify(updatedIds))
    }
  }, [sessions, earnedIds, storageKey])

  const xp = earnedIds.length * 50
  const level = Math.floor(xp / 200) + 1
  const currentLevelXP = xp % 200
  const progress = (currentLevelXP / 200) * 100

  const badges = [
    {
      name: 'First Step',
      icon: '🌱',
      description: 'Complete your first session',
      unlocked: earnedIds.length >= 1
    },
    {
      name: 'Focus Star',
      icon: '⭐',
      description: 'Complete 5 sessions',
      unlocked: earnedIds.length >= 5
    },
    {
      name: 'Study Champion',
      icon: '🏆',
      description: 'Complete 10 sessions',
      unlocked: earnedIds.length >= 10
    },
    {
      name: 'Knowledge Master',
      icon: '👑',
      description: 'Complete 20 sessions',
      unlocked: earnedIds.length >= 20
    }
  ]

  return (
    <div className="study-quest">
      <div className="quest-heading">
        <h2>🚀 Study Quest</h2>
        <p>Turn your learning journey into an adventure!</p>
      </div>

      <div className="quest-stats">
        <div className="quest-card xp-card">
          <span>⚡</span>
          <h3>{xp} XP</h3>
          <p>Total Experience Points</p>
        </div>

        <div className="quest-card level-card">
          <span>🎮</span>
          <h3>Level {level}</h3>
          <p>Your current level</p>
        </div>

        <div className="quest-card completed-card">
          <span>📚</span>
          <h3>{earnedIds.length}</h3>
          <p>Sessions Completed</p>
        </div>
      </div>

      <div className="quest-section">
        <h3>🌟 Level Progress</h3>
        <p>{currentLevelXP} / 200 XP to the next level</p>

        <div className="quest-progress">
          <div
            className="quest-progress-fill"
            style={{ width: `${progress}%` }}
          />
        </div>

        <p className="quest-hint">
          Complete another study session to earn 50 XP!
        </p>
      </div>

      <div className="quest-section">
        <h3>🏅 Achievement Badges</h3>

        <div className="badge-grid">
          {badges.map(badge => (
            <div
              className={`achievement-badge ${
                badge.unlocked ? 'unlocked' : 'locked'
              }`}
              key={badge.name}
            >
              <span>{badge.icon}</span>
              <h4>{badge.name}</h4>
              <p>{badge.description}</p>
              <small>
                {badge.unlocked ? '✓ Unlocked' : '🔒 Locked'}
              </small>
            </div>
          ))}
        </div>
      </div>

      <div className="quest-note">
        💡 <strong>Quest rule:</strong> Mark a study session as
        Completed in your Study Planner to earn 50 XP.
        Each session gives XP only once.
      </div>
    </div>
  )
}

export default StudyQuest
