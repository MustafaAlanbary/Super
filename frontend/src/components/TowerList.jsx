import React, { useState, useEffect } from 'react';
import axios from 'axios';
import TowerForm from './TowerForm';

function TowerList({ agentId, onTowerSelect }) {
    const [towers, setTowers] = useState([]);
    const [editingTower, setEditingTower] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const fetchTowers = (currentAgentId) => {
        if (!currentAgentId) {
            setTowers([]);
            return;
        }
        setLoading(true);
        setError('');
        axios.get(`/api/towers/?agent=${currentAgentId}`)
            .then(response => {
                setTowers(response.data);
                setLoading(false);
            })
            .catch(err => {
                console.error(`Error fetching towers for agent ${currentAgentId}:`, err);
                setError('Failed to load towers.');
                setLoading(false);
            });
    };

    useEffect(() => {
        fetchTowers(agentId);
        setEditingTower(null); // Reset edit state when agent changes
    }, [agentId]);

    const handleFormSubmit = (submittedTower) => {
        if (editingTower) {
            setTowers(towers.map(t => (t.id === submittedTower.id ? submittedTower : t)));
        } else {
            setTowers([...towers, submittedTower]);
        }
        setEditingTower(null);
    };

    const handleDelete = (towerId) => {
        if (window.confirm('Are you sure you want to delete this tower?')) {
            axios.delete(`/api/towers/${towerId}/`)
                .then(() => {
                    setTowers(towers.filter(tower => tower.id !== towerId));
                })
                .catch(err => {
                    console.error('Error deleting tower:', err);
                    alert('Failed to delete tower.');
                });
        }
    };

    if (!agentId) {
        return null;
    }

    if (loading) {
        return <h1>Loading towers...</h1>;
    }

    if (error) {
        return <div style={{ color: 'red' }}>{error}</div>;
    }

    return (
        <div className="tower-list">
            <h3>Towers</h3>
            <TowerForm
                key={editingTower ? editingTower.id : 'add'}
                agentId={agentId}
                towerToEdit={editingTower}
                onFormSubmit={handleFormSubmit}
                onCancel={() => setEditingTower(null)}
            />
            {towers.length > 0 ? (
                <ul>
                    {towers.map(tower => (
                        <li key={tower.id}>
                            <span onClick={() => onTowerSelect(tower.id)} style={{ cursor: 'pointer' }}>
                                {tower.name}
                            </span>
                            <button onClick={() => setEditingTower(tower)} style={{ marginLeft: '1rem' }}>
                                Edit
                            </button>
                            <button onClick={() => handleDelete(tower.id)} style={{ marginLeft: '0.5rem' }}>
                                Delete
                            </button>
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
