
import { useEffect, useState } from 'react'
import './StudyLibrary.css'

const categories = [
  'All',
  'Mathematics',
  'Physics',
  'Chemistry',
  'Biology',
  'Computer Science',
  'Programming',
  'Artificial Intelligence',
  'Engineering',
  'History',
  'Geography',
  'Literature',
  'Business',
  'Economics',
  'Languages',
  'Arts',
  'General Knowledge'
]

function StudyLibrary() {
  const [books, setBooks] = useState([])

  const [favorites, setFavorites] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('libraryFavorites') || '[]')
    } catch {
      return []
    }
  })

  const [readingList, setReadingList] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('readingList') || '[]')
    } catch {
      return []
    }
  })

  const [search, setSearch] = useState('education')
  const [category, setCategory] = useState('All')
  const [showFavorites, setShowFavorites] = useState(false)
  const [showReadingList, setShowReadingList] = useState(false)
const [dailyGoal, setDailyGoal] = useState(() => {
  return Number(localStorage.getItem('dailyReadingGoal')) || 30
})

const [todayMinutes, setTodayMinutes] = useState(() => {
  const savedDate = localStorage.getItem('readingDate')
  const today = new Date().toDateString()

  if (savedDate !== today) {
    localStorage.setItem('readingDate', today)
    localStorage.setItem('todayReadingMinutes', '0')
    return 0
  }

  return Number(localStorage.getItem('todayReadingMinutes')) || 0
})
  const [loading, setLoading] = useState(false)

const updateDailyGoal = (value) => {
  const goal = Math.max(1, Number(value) || 1)

  setDailyGoal(goal)
  localStorage.setItem('dailyReadingGoal', String(goal))
}

const addReadingMinutes = (minutes) => {
  const updatedMinutes = todayMinutes + Number(minutes)

  setTodayMinutes(updatedMinutes)
  localStorage.setItem('todayReadingMinutes', String(updatedMinutes))
  localStorage.setItem('readingDate', new Date().toDateString())
}

const readingGoalProgress = Math.min(
  100,
  Math.round((todayMinutes / dailyGoal) * 100)
)

  // Search books
  const searchBooks = async (query) => {
    setLoading(true)

    try {
      const response = await fetch(
        `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=24`
      )

      if (!response.ok) {
        throw new Error('Book search failed')
      }

      const data = await response.json()

      const results = (data.docs || []).map((book) => ({
        id: book.key,
        title: book.title || 'Untitled',
        author: book.author_name?.[0] || 'Unknown author',
        year: book.first_publish_year || 'Not available',
        cover: book.cover_i
          ? `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`
          : null,
        key: book.key
      }))

      setBooks(results)
    } catch (error) {
      console.error(error)
      alert('Unable to load books. Please check your internet connection.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    searchBooks('education')
  }, [])

  // Search form
  const handleSearch = (e) => {
    e.preventDefault()

    const query = search.trim() || 'education'

    setShowFavorites(false)
    setShowReadingList(false)

    searchBooks(query)
  }

  // Select subject
  const handleCategory = (item) => {
    setCategory(item)

    const query = item === 'All' ? 'education' : item

    setSearch(query)
    setShowFavorites(false)
    setShowReadingList(false)

    searchBooks(query)
  }

  // Add or remove favorites
  const toggleFavorite = (book) => {
    const exists = favorites.some((item) => item.id === book.id)

    const updated = exists
      ? favorites.filter((item) => item.id !== book.id)
      : [...favorites, book]

    setFavorites(updated)
    localStorage.setItem('libraryFavorites', JSON.stringify(updated))
  }

  // Add or remove reading list books
  const toggleReadingList = (book) => {
    const exists = readingList.some((item) => item.id === book.id)

    const updated = exists
      ? readingList.filter((item) => item.id !== book.id)
      : [
          ...readingList,
          {
            ...book,
            status: 'Not Started',
            progress: 0
          }
        ]

    setReadingList(updated)
    localStorage.setItem('readingList', JSON.stringify(updated))
  }

  // Update reading status
  const updateReadingStatus = (id, status) => {
    const updated = readingList.map((book) => {
      if (book.id !== id) return book

      return {
        ...book,
        status,
        progress:
          status === 'Completed'
            ? 100
            : status === 'Not Started'
              ? 0
              : book.progress
      }
    })

    setReadingList(updated)
    localStorage.setItem('readingList', JSON.stringify(updated))
  }

  // Update reading progress
  const updateProgress = (id, progress) => {
    const value = Number(progress)

    const updated = readingList.map((book) => {
      if (book.id !== id) return book

      return {
        ...book,
        progress: value,
        status:
          value === 100
            ? 'Completed'
            : value === 0
              ? 'Not Started'
              : 'Reading'
      }
    })

    setReadingList(updated)
    localStorage.setItem('readingList', JSON.stringify(updated))
  }
const totalReadingBooks = readingList.length

const currentlyReading = readingList.filter(
  (book) => book.status === 'Reading'
).length

const completedBooks = readingList.filter(
  (book) => book.status === 'Completed'
).length

const averageProgress = totalReadingBooks === 0
  ? 0
  : Math.round(
      readingList.reduce(
        (total, book) => total + (book.progress || 0),
        0
      ) / totalReadingBooks
    )
  // Select books to display
  const visibleBooks = showReadingList
    ? readingList
    : showFavorites
      ? favorites
      : books

  return (
    <div className="library-container">

{/* Daily Reading Goal */}
<div className="daily-goal-card">

  <h2>🎯 Daily Reading Goal</h2>

  <p>Set your daily reading target in minutes.</p>

  <div className="goal-input">
    <label>Daily Goal (minutes)</label>

    <input
      type="number"
      min="1"
      value={dailyGoal}
      onChange={(e) => updateDailyGoal(e.target.value)}
    />
  </div>

  <h3>
    📖 Today's Reading: {todayMinutes} minutes
  </h3>

  <div className="goal-progress">
    <div
      className="goal-progress-fill"
      style={{ width: `${readingGoalProgress}%` }}
    />
  </div>

  <h3>{readingGoalProgress}% Completed</h3>

  {readingGoalProgress >= 100 ? (
    <p>🎉 Congratulations! Daily reading goal achieved!</p>
  ) : (
    <p>Keep going! You're doing great. 💜</p>
  )}

  <button
    type="button"
    onClick={() => addReadingMinutes(15)}
  >
    + Add 15 Minutes
  </button>

</div>

{/* Reading Statistics Dashboard */}
<div className="reading-statistics">

  <div className="stat-card stat-purple">
    <h3>📚 Total Books</h3>
    <h2>{totalReadingBooks}</h2>
  </div>

  <div className="stat-card stat-blue">
    <h3>📖 Currently Reading</h3>
    <h2>{currentlyReading}</h2>
  </div>

  <div className="stat-card stat-green">
    <h3>🏆 Completed</h3>
    <h2>{completedBooks}</h2>
  </div>

  <div className="stat-card stat-orange">
    <h3>📈 Average Progress</h3>
    <h2>{averageProgress}%</h2>
  </div>

</div>

      <div className="library-heading">
        <span>📚 YOUR DIGITAL LIBRARY</span>
        <h1>Explore the World of Books</h1>
        <p>
          Discover knowledge, learn something new and grow every day.
        </p>
      </div>

      {/* Search */}
      <form className="library-search" onSubmit={handleSearch}>
        <input
          type="text"
          placeholder="Search books, authors or subjects..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <button type="submit">
          🔍 Search
        </button>
      </form>

      {/* Navigation */}
      <div className="library-actions">

        <button
          type="button"
          className={
            !showFavorites && !showReadingList ? 'active-filter' : ''
          }
          onClick={() => {
            setShowFavorites(false)
            setShowReadingList(false)
          }}
        >
          📚 All Books
        </button>

        <button
          type="button"
          className={showFavorites ? 'active-filter' : ''}
          onClick={() => {
            setShowFavorites(true)
            setShowReadingList(false)
          }}
        >
          ❤️ Favorites ({favorites.length})
        </button>

        <button
          type="button"
          className={showReadingList ? 'active-filter' : ''}
          onClick={() => {
            setShowReadingList(true)
            setShowFavorites(false)
          }}
        >
          📖 My Reading List ({readingList.length})
        </button>

      </div>

      {/* Categories */}
      {!showFavorites && !showReadingList && (
        <>
          <h2>Explore Subjects</h2>

          <div className="category-list">
            {categories.map((item) => (
              <button
                type="button"
                key={item}
                className={
                  category === item ? 'selected-category' : ''
                }
                onClick={() => handleCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </>
      )}

      {/* Book heading */}
      <div className="library-results-heading">
        <h2>
          {showReadingList
            ? '📖 My Reading List'
            : showFavorites
              ? '❤️ My Favorite Books'
              : '📚 Available Books'}
        </h2>

        <span>{visibleBooks.length} books</span>
      </div>

      {/* Loading */}
      {loading && !showFavorites && !showReadingList ? (
        <div className="library-message">
          <h2>📚 Finding books...</h2>
          <p>Please wait.</p>
        </div>
      ) : visibleBooks.length === 0 ? (
        <div className="library-message">
          <h2>
            {showReadingList
              ? 'Your reading list is empty!'
              : showFavorites
                ? 'No favorite books yet!'
                : 'No books found'}
          </h2>

          <p>
            {showReadingList
              ? 'Add books using the Add to Reading List button.'
              : 'Try another search or explore another subject.'}
          </p>
        </div>
      ) : (

        <div className="book-grid">

          {visibleBooks.map((book) => (
            <div className="book-card" key={book.id}>

              {/* Favorite */}
              <button
                type="button"
                className="favorite-button"
                onClick={() => toggleFavorite(book)}
                aria-label="Toggle favorite"
              >
                {favorites.some((item) => item.id === book.id)
                  ? '❤️'
                  : '🤍'}
              </button>

              {/* Cover */}
              <div className="book-cover">
                {book.cover ? (
                  <img src={book.cover} alt={book.title} />
                ) : (
                  <div className="no-cover">📚</div>
                )}
              </div>

              {/* Details */}
              <div className="book-info">
                <h3>{book.title}</h3>

                <p>✍️ {book.author}</p>
                <p>📅 {book.year}</p>

                <a
                  className="read-book-button"
                  href={`https://openlibrary.org${book.key}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  View Book
                </a>

                {/* Add to Reading List */}
                {!showReadingList && (
                  <button
                    type="button"
                    className="read-book-button"
                    style={{
                      width: '100%',
                      marginTop: '10px',
                      border: 'none'
                    }}
                    onClick={() => toggleReadingList(book)}
                  >
                    {readingList.some((item) => item.id === book.id)
                      ? '✓ Added to Reading List'
                      : '📖 Add to Reading List'}
                  </button>
                )}

                {/* Reading Progress */}
                {showReadingList && (
                  <div className="reading-progress">

                    <label>Reading Status</label>

                    <select
                      value={book.status || 'Not Started'}
                      onChange={(e) =>
                        updateReadingStatus(book.id, e.target.value)
                      }
                    >
                      <option value="Not Started">Not Started</option>
                      <option value="Reading">Reading</option>
                      <option value="Completed">Completed</option>
                    </select>

                    <label>
                      Reading Progress: {book.progress || 0}%
                    </label>

                    <input
                      type="range"
                      min="0"
                      max="100"
                      step="5"
                      value={book.progress || 0}
                      onChange={(e) =>
                        updateProgress(book.id, e.target.value)
                      }
                    />

                    <p>
                      {book.status === 'Completed'
                        ? '🎉 Book Completed!'
                        : 'Keep learning!'}
                    </p>

                    <button
                      type="button"
                      className="read-book-button"
                      style={{
                        width: '100%',
                        marginTop: '10px',
                        border: 'none'
                      }}
                      onClick={() => toggleReadingList(book)}
                    >
                      Remove from Reading List
                    </button>

                  </div>
                )}

              </div>
            </div>
          ))}

        </div>
      )}

      <p className="library-footer">
        Book details provided by Open Library.
        Reading and download availability depends on book permissions.
      </p>

    </div>
  )
}

export default StudyLibrary
