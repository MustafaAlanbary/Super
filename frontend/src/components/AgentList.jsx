import React, { useState, useEffect } from 'react';
import axios from 'axios';

function AgentList({ onAgentSelect }) {
    const [agents, setAgents] = useState([]);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        axios.get('/api/agents/')
            .then(response => {
                setAgents(response.data);
                setLoading(false);
            })
            .catch(error => {
                console.error('Error fetching agents:', error);
                setError('Failed to load agents.');
                setLoading(false);
            });
    }, []); // The empty dependency array ensures this effect runs only once on mount

    if (loading) {
        return <div>Loading agents...</div>;
    }

    if (error) {
        return <div style={{ color: 'red' }}>{error}</div>;
    }

    return (
        <div>
            <h2>Agents</h2>
            {agents.length > 0 ? (
                <ul>
                    {agents.map(agent => (
                        <li key={agent.id} onClick={() => onAgentSelect(agent.id)} style={{ cursor: 'pointer' }}>
                            {agent.name}
                        </li>
                    ))}
                </ul>
            ) : (
                <p>No agents found.</p>
            )}
        </div>
    );
}

export default AgentList;
