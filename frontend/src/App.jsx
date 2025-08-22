import React, { useState } from 'react';
import AgentList from './components/AgentList';
import TowerList from './components/TowerList';
import SectorList from './components/SectorList';
import DeviceList from './components/DeviceList';
import './index.css';

function App() {
  const [selectedAgentId, setSelectedAgentId] = useState(null);
  const [selectedTowerId, setSelectedTowerId] = useState(null);
  const [selectedSectorId, setSelectedSectorId] = useState(null);

  const handleAgentSelect = (agentId) => {
    setSelectedAgentId(agentId);
    setSelectedTowerId(null);
    setSelectedSectorId(null);
  };

  const handleTowerSelect = (towerId) => {
    setSelectedTowerId(towerId);
    setSelectedSectorId(null);
  }

  const handleSectorSelect = (sectorId) => {
    setSelectedSectorId(sectorId);
  }

  return (
    <div className="App">
      <header className="App-header">
        <h1>Network Monitoring Dashboard</h1>
      </header>
      <main style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'flex-start' }}>
        <div style={{ flex: 1 }}>
            <AgentList onAgentSelect={handleAgentSelect} />
        </div>
        <div style={{ flex: 1 }}>
            <TowerList agentId={selectedAgentId} onTowerSelect={handleTowerSelect} />
        </div>
        <div style={{ flex: 1 }}>
            <SectorList towerId={selectedTowerId} onSectorSelect={handleSectorSelect} />
        </div>
        <div style={{ flex: 1 }}>
            <DeviceList sectorId={selectedSectorId} />
        </div>
      </main>
    </div>
  );
}

export default App;
