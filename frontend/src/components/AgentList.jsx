import React, { useState, useEffect } from 'react';
import axios from 'axios';
import AgentForm from './AgentForm';

function AgentList({ onAgentSelect }) {
    const [agents, setAgents] = useState([]);
    const [editingAgent, setEditingAgent] = useState(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);

    const fetchAgents = () => {
        setLoading(true);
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
    };

    useEffect(() => {
        fetchAgents();
    }, []);

    const handleFormSubmit = (submittedAgent) => {
        if (editingAgent) {
            // Update existing agent in the list
            setAgents(agents.map(agent => (agent.id === submittedAgent.id ? submittedAgent : agent)));
        } else {
            // Add new agent to the list
            setAgents([...agents, submittedAgent]);
        }
        setEditingAgent(null); // Close the form
    };

    const handleDelete = (agentId) => {
        if (window.confirm('Are you sure you want to delete this agent?')) {
            axios.delete(`/api/agents/${agentId}/`)
                .then(() => {
                    setAgents(agents.filter(agent => agent.id !== agentId));
                })
                .catch(err => {
                    console.error('Error deleting agent:', err);
                    alert('Failed to delete agent.');
                });
        }
    };

    if (loading) {
        return <div>Loading agents...</div>;
    }

    if (error) {
        return <div style={{ color: 'red' }}>{error}</div>;
    }

    return (
        <div>
            <h2>Agents</h2>
            <AgentForm
                key={editingAgent ? editingAgent.id : 'add'} // key helps React to re-render the form
                agentToEdit={editingAgent}
                onFormSubmit={handleFormSubmit}
                onCancel={() => setEditingAgent(null)}
            />
            {agents.length > 0 ? (
                <ul>
                    {agents.map(agent => (
                        <li key={agent.id}>
                            <span onClick={() => onAgentSelect(agent.id)} style={{ cursor: 'pointer' }}>
                                {agent.name}
                            </span>
                            <button onClick={() => setEditingAgent(agent)} style={{ marginLeft: '1rem' }}>
                                Edit
                            </button>
                            <button onClick={() => handleDelete(agent.id)} style={{ marginLeft: '0.5rem' }}>
                                Delete
                            </button>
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
