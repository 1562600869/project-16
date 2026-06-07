import { useState, useEffect, useRef, useCallback } from 'react'

interface User {
  id: number
  name: string
  email: string
  username: string
}

interface SearchableDropdownProps {
  placeholder?: string
  onSelect?: (user: User) => void
}

export default function SearchableDropdown({
  placeholder = 'Search users...',
  onSelect,
}: SearchableDropdownProps) {
  const [users, setUsers] = useState<User[]>([])
  const [query, setQuery] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setLoading(true)
    setError(null)

    fetch('https://jsonplaceholder.typicode.com/users')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json()
      })
      .then((data: User[]) => {
        setUsers(data)
        setLoading(false)
      })
      .catch((err: Error) => {
        setError(err.message || 'Failed to load users')
        setLoading(false)
      })
  }, [])

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const filtered = users.filter(
    (u) =>
      u.name.toLowerCase().includes(query.toLowerCase()) ||
      u.email.toLowerCase().includes(query.toLowerCase()) ||
      u.username.toLowerCase().includes(query.toLowerCase())
  )

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value)
    setSelectedUser(null)
    setIsOpen(true)
  }, [])

  const handleSelect = useCallback(
    (user: User) => {
      setSelectedUser(user)
      setQuery(user.name)
      setIsOpen(false)
      onSelect?.(user)
    },
    [onSelect]
  )

  const handleFocus = useCallback(() => {
    if (!selectedUser) setIsOpen(true)
  }, [selectedUser])

  const handleClear = useCallback(() => {
    setQuery('')
    setSelectedUser(null)
    setIsOpen(true)
  }, [])

  return (
    <div ref={containerRef} style={styles.container}>
      <div style={styles.inputWrapper}>
        <input
          type="text"
          value={query}
          onChange={handleInputChange}
          onFocus={handleFocus}
          placeholder={placeholder}
          style={styles.input}
        />
        {query && (
          <button onClick={handleClear} style={styles.clearBtn} aria-label="Clear">
            &times;
          </button>
        )}
      </div>

      {isOpen && (
        <ul style={styles.dropdown}>
          {loading && <li style={styles.statusItem}>Loading...</li>}

          {error && (
            <li style={{ ...styles.statusItem, color: '#e53e3e' }}>
              Error: {error}
            </li>
          )}

          {!loading && !error && filtered.length === 0 && (
            <li style={styles.statusItem}>No results found</li>
          )}

          {!loading &&
            !error &&
            filtered.map((user) => (
              <li
                key={user.id}
                onClick={() => handleSelect(user)}
                style={styles.item}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.backgroundColor = '#f0f4ff')
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.backgroundColor = 'transparent')
                }
              >
                <span style={styles.name}>{user.name}</span>
                <span style={styles.email}>{user.email}</span>
              </li>
            ))}
        </ul>
      )}
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    position: 'relative',
    width: 360,
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  inputWrapper: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
  },
  input: {
    width: '100%',
    padding: '10px 32px 10px 12px',
    fontSize: 14,
    border: '1px solid #d1d5db',
    borderRadius: 8,
    outline: 'none',
    boxSizing: 'border-box',
  },
  clearBtn: {
    position: 'absolute',
    right: 8,
    background: 'none',
    border: 'none',
    fontSize: 18,
    cursor: 'pointer',
    color: '#9ca3af',
    lineHeight: 1,
  },
  dropdown: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    marginTop: 4,
    padding: 0,
    listStyle: 'none',
    background: '#fff',
    border: '1px solid #d1d5db',
    borderRadius: 8,
    maxHeight: 240,
    overflowY: 'auto' as const,
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
    zIndex: 10,
  },
  statusItem: {
    padding: '12px 14px',
    color: '#6b7280',
    fontSize: 14,
  },
  item: {
    padding: '10px 14px',
    cursor: 'pointer',
    display: 'flex',
    flexDirection: 'column' as const,
    gap: 2,
    transition: 'background 0.15s',
  },
  name: {
    fontSize: 14,
    fontWeight: 500,
    color: '#111827',
  },
  email: {
    fontSize: 12,
    color: '#6b7280',
  },
}
