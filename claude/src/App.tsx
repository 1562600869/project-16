import SearchableDropdown from './SearchableDropdown'

export default function App() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', justifyContent: 'center', paddingTop: 80, background: '#f9fafb' }}>
      <div>
        <h2 style={{ marginBottom: 16, fontSize: 20, fontFamily: 'sans-serif' }}>Select a User</h2>
        <SearchableDropdown
          onSelect={(user) => console.log('Selected:', user)}
        />
      </div>
    </div>
  )
}
