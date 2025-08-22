import React, { useState } from 'react';
import AgentList from './AgentList';
import TowerList from './TowerList';
import SectorList from './SectorList';
import DeviceList from './DeviceList';

function Dashboard() {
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
    };

    const handleSectorSelect = (sectorId) => {
        setSelectedSectorId(sectorId);
    };

    return (
        <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'flex-start', width: '100%' }}>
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
        </div>
    );
}

export default Dashboard;
