import React, { useState, useEffect } from 'react';
import axios from 'axios';

function TowerList({ agentId, onTowerSelect }) {
    const [towers, setTowers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!agentId) {
            setTowers([]);
            return;
        }

        setLoading(true);
        setError('');
        axios.get(`/api/towers/?agent=${agentId}`)
            .then(response => {
                setTowers(response.data);
                setLoading(false);
            })
            .catch(error => {
                console.error(`Error fetching towers for agent ${agentId}:`, error);
                setError('Failed to load towers.');
                setLoading(false);
            });
    }, [agentId]); // Re-run the effect when agentId changes

    if (!agentId) {
        return null; // Don't render anything if no agent is selected
    }

    if (loading) {
        return <div>Loading towers...</div>;
    }

    if (error) {
        return <div style={{ color: 'red' }}>{error}</div>;
    }

    return (
        <div className="tower-list">
            <h3>Towers</h3>
            {towers.length > 0 ? (
                <ul>
                    {towers.map(tower => (
                        <li key={tower.id} onClick={() => onTowerSelect(tower.id)} style={{ cursor: 'pointer' }}>
                            {tower.name}
                        </li>
                    ))}
                </ul>
            ) : (
                <p>No towers found for this agent.</p>
            )}
        </div>
    );
}

export default TowerList;
