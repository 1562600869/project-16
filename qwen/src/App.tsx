import React from 'react';
import SearchableDropdown from './SearchableDropdown';

const App: React.FC = () => {
  return (
    <div style={{ padding: 20 }}>
      <h1 style={{ textAlign: 'center', fontFamily: 'sans-serif' }}>Searchable Dropdown</h1>
      <SearchableDropdown />
    </div>
  );
};

export default App;
