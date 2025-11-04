import { useEffect, useMemo, useState } from 'react'
import './App.css'

type User = {
  id: number
  name: string
  username: string
  email: string
}

type Post = {
  userId: number
  id: number
  title: string
  body: string
}

function App() {
  const [users, setUsers] = useState<User[]>([])
  const [usersLoading, setUsersLoading] = useState<boolean>(false)
  const [usersError, setUsersError] = useState<string | null>(null)

  const [selectedUserId, setSelectedUserId] = useState<number | null>(null)

  const [posts, setPosts] = useState<Post[]>([])
  const [postsLoading, setPostsLoading] = useState<boolean>(false)
  const [postsError, setPostsError] = useState<string | null>(null)

  const [filter, setFilter] = useState<string>('')
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('theme') as 'light' | 'dark' | null
    if (saved === 'light' || saved === 'dark') return saved
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  })

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('theme', theme)
  }, [theme])

  useEffect(() => {
    let ignore = false
    const fetchUsers = async () => {
      setUsersLoading(true)
      setUsersError(null)
      try {
        const res = await fetch('https://jsonplaceholder.typicode.com/users')
        if (!res.ok) throw new Error('Failed to fetch users')
        const data: User[] = await res.json()
        if (!ignore) {
          setUsers(data)
        }
      } catch (e) {
        if (!ignore) setUsersError((e as Error).message)
      } finally {
        if (!ignore) setUsersLoading(false)
      }
    }
    fetchUsers()
    return () => {
      ignore = true
    }
  }, [])

  useEffect(() => {
    if (selectedUserId == null) {
      setPosts([])
      setPostsError(null)
      setPostsLoading(false)
      return
    }
    let ignore = false
    const fetchPosts = async () => {
      setPostsLoading(true)
      setPostsError(null)
      try {
        const res = await fetch(`https://jsonplaceholder.typicode.com/posts?userId=${selectedUserId}`)
        if (!res.ok) throw new Error('Failed to fetch posts')
        const data: Post[] = await res.json()
        if (!ignore) setPosts(data)
      } catch (e) {
        if (!ignore) setPostsError((e as Error).message)
      } finally {
        if (!ignore) setPostsLoading(false)
      }
    }
    fetchPosts()
    return () => {
      ignore = true
    }
  }, [selectedUserId])

  const filteredPosts = useMemo(() => {
    const term = filter.trim().toLowerCase()
    if (!term) return posts
    return posts.filter((p) => p.title.toLowerCase().includes(term))
  }, [filter, posts])

  return (
    <div className="app">
      <header className="app__header">
        <h1 className="app__title">User Posts Dashboard</h1>
        <div className="app__controls">
          <button
            className="btn btn--theme"
            onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
            aria-label="Toggle theme"
          >
            {theme === 'light' ? '🌞 Light' : '🌙 Dark'}
          </button>
        </div>
      </header>

      <div className="layout">
        <aside className="sidebar">
          <div className="sidebar__header">
            <h2 className="sidebar__title">Users</h2>
          </div>
          {usersLoading && <div className="state">Loading users…</div>}
          {usersError && <div className="state state--error">{usersError}</div>}
          {!usersLoading && !usersError && (
            <ul className="user-list">
              {users.map((u) => (
                <li key={u.id}>
                  <button
                    className={
                      'user-list__item' + (selectedUserId === u.id ? ' user-list__item--active' : '')
                    }
                    onClick={() => setSelectedUserId(u.id)}
                  >
                    <span className="user-list__name">{u.name}</span>
                    <span className="user-list__username">@{u.username}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </aside>

        <main className="content">
          <div className="content__header">
            <h2 className="content__title">
              {selectedUserId ? `Posts by User #${selectedUserId}` : 'Select a user to view posts'}
            </h2>
            <div className="content__actions">
              <input
                type="text"
                placeholder="Filter by title…"
                value={filter}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFilter(e.target.value)}
                className="input"
                disabled={!selectedUserId}
              />
            </div>
          </div>

          {postsLoading && <div className="state">Loading posts…</div>}
          {postsError && <div className="state state--error">{postsError}</div>}
          {!postsLoading && !postsError && selectedUserId && (
            <ul className="posts">
              {filteredPosts.map((p) => (
                <li key={p.id} className="post">
                  <h3 className="post__title">{p.title}</h3>
                  <p className="post__body">{p.body}</p>
                </li>
              ))}
              {filteredPosts.length === 0 && (
                <li className="state">No posts match your filter.</li>
              )}
            </ul>
          )}
        </main>
      </div>
    </div>
  )
}

export default App
