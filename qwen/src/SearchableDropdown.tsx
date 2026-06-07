import React, { useState, useEffect, useRef, useCallback } from 'react';

interface User {
  id: number;
  name: string;
  email: string;
}

type Status = 'idle' | 'loading' | 'success' | 'error';

const SearchableDropdown: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [status, setStatus] = useState<Status>('idle');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Fetch users from JSONPlaceholder
  useEffect(() => {
    let cancelled = false;
    const fetchUsers = async () => {
      setStatus('loading');
      try {
        const response = await fetch('https://jsonplaceholder.typicode.com/users');
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data: User[] = await response.json();
        if (!cancelled) {
          setUsers(data);
          setStatus('success');
        }
      } catch (err) {
        if (!cancelled) {
          setStatus('error');
        }
      }
    };
    fetchUsers();
    return () => {
      cancelled = true;
    };
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredUsers = users.filter((user) =>
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSelect = useCallback((user: User) => {
    setSelectedUser(user);
    setSearchTerm(user.name);
    setIsOpen(false);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setIsOpen(true);
    if (selectedUser && e.target.value !== selectedUser.name) {
      setSelectedUser(null);
    }
  };

  const handleRetry = () => {
    setStatus('loading');
    fetch('https://jsonplaceholder.typicode.com/users')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        return res.json();
      })
      .then((data: User[]) => {
        setUsers(data);
        setStatus('success');
      })
      .catch(() => setStatus('error'));
  };

  return (
    <div ref={containerRef} style={styles.container}>
      <label style={styles.label}>Select a User</label>
      <div style={styles.inputWrapper}>
        <input
          type="text"
          value={searchTerm}
          onChange={handleInputChange}
          onFocus={() => setIsOpen(true)}
          placeholder={status === 'loading' ? 'Loading users...' : 'Search users...'}
          style={styles.input}
          disabled={status === 'loading'}
        />
        <span style={styles.arrow}>{isOpen ? '▲' : '▼'}</span>
      </div>

      {isOpen && (
        <ul style={styles.dropdown}>
          {status === 'loading' && (
            <li style={styles.message}>
              <span style={styles.spinner}>⏳</span> Loading users...
            </li>
          )}

          {status === 'error' && (
            <li style={styles.message}>
              <span style={styles.errorIcon}>❌</span>
              Failed to load users.{' '}
              <button onClick={handleRetry} style={styles.retryButton}>
                Retry
              </button>
            </li>
          )}

          {status === 'success' && filteredUsers.length === 0 && (
            <li style={styles.message}>
              <span style={styles.emptyIcon}>🔍</span> No users found matching "{searchTerm}"
            </li>
          )}

          {status === 'success' &&
            filteredUsers.map((user) => (
              <li
                key={user.id}
                style={{
                  ...styles.option,
                  ...(selectedUser?.id === user.id ? styles.optionSelected : {}),
                }}
                onClick={() => handleSelect(user)}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLLIElement).style.backgroundColor = '#f0f4ff';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLLIElement).style.backgroundColor =
                    selectedUser?.id === user.id ? '#e8f0fe' : 'transparent';
                }}
              >
                <div style={styles.userName}>{user.name}</div>
                <div style={styles.userEmail}>{user.email}</div>
              </li>
            ))}
        </ul>
      )}

      {selectedUser && (
        <div style={styles.selected}>
          Selected: <strong>{selectedUser.name}</strong> ({selectedUser.email})
        </div>
      )}
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    position: 'relative',
    width: 360,
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    margin: '40px auto',
  },
  label: {
    display: 'block',
    marginBottom: 6,
    fontWeight: 600,
    fontSize: 14,
    color: '#333',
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
    border: '1px solid #ccc',
    borderRadius: 6,
    outline: 'none',
    boxSizing: 'border-box',
    transition: 'border-color 0.2s',
  },
  arrow: {
    position: 'absolute',
    right: 10,
    fontSize: 10,
    color: '#888',
    pointerEvents: 'none',
  },
  dropdown: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    maxHeight: 240,
    overflowY: 'auto',
    border: '1px solid #ddd',
    borderRadius: 6,
    marginTop: 4,
    padding: 0,
    listStyle: 'none',
    backgroundColor: '#fff',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
    zIndex: 10,
  },
  option: {
    padding: '10px 12px',
    cursor: 'pointer',
    borderBottom: '1px solid #f0f0f0',
    transition: 'background-color 0.15s',
  },
  optionSelected: {
    backgroundColor: '#e8f0fe',
  },
  userName: {
    fontWeight: 500,
    fontSize: 14,
    color: '#222',
  },
  userEmail: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  message: {
    padding: '16px 12px',
    textAlign: 'center',
    color: '#666',
    fontSize: 14,
  },
  spinner: {
    marginRight: 6,
  },
  errorIcon: {
    marginRight: 6,
  },
  emptyIcon: {
    marginRight: 6,
  },
  retryButton: {
    marginLeft: 8,
    padding: '4px 12px',
    fontSize: 13,
    border: '1px solid #ccc',
    borderRadius: 4,
    backgroundColor: '#f9f9f9',
    cursor: 'pointer',
  },
  selected: {
    marginTop: 12,
    padding: '10px 12px',
    backgroundColor: '#f5f7fa',
    borderRadius: 6,
    fontSize: 14,
    color: '#333',
  },
};

export default SearchableDropdown;
