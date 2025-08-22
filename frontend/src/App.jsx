import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Dashboard from './components/Dashboard';
import DiscoveryPage from './components/DiscoveryPage';
import './index.css';

function App() {
  return (
    <Router>
      <div className="App">
        <header className="App-header" style={{ marginBottom: '2rem' }}>
          <h1>Network Monitoring Dashboard</h1>
          <nav>
            <Link to="/" style={{ marginRight: '1rem' }}>Dashboard</Link>
            <Link to="/discover">Discovery</Link>
          </nav>
        </header>
        <main>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/discover" element={<DiscoveryPage />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
