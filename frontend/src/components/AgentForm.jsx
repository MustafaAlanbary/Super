import React, { useState, useEffect } from 'react';
import axios from 'axios';

function AgentForm({ agentToEdit, onFormSubmit, onCancel }) {
    const [name, setName] = useState('');
    const [contactInfo, setContactInfo] = useState('');
    const [error, setError] = useState('');

    const isEditMode = Boolean(agentToEdit);

    useEffect(() => {
        if (isEditMode) {
            setName(agentToEdit.name);
            setContactInfo(agentToEdit.contact_info || '');
        } else {
            setName('');
            setContactInfo('');
        }
    }, [agentToEdit, isEditMode]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!name) {
            setError('Name is required.');
            return;
        }
        setError('');

        const agentData = { name, contact_info: contactInfo };
        const url = isEditMode ? `/api/agents/${agentToEdit.id}/` : '/api/agents/';
        const method = isEditMode ? 'put' : 'post';

        axios({ method, url, data: agentData })
            .then(response => {
                onFormSubmit(response.data);
            })
            .catch(err => {
                console.error(`Error ${isEditMode ? 'updating' : 'adding'} agent:`, err);
                setError(`Failed to ${isEditMode ? 'update' : 'add'} agent.`);
            });
    };

    return (
        <form onSubmit={handleSubmit} style={{ margin: '1rem 0', padding: '1rem', border: '1px solid #444' }}>
            <h4>{isEditMode ? 'Edit Agent' : 'Add New Agent'}</h4>
            {error && <p style={{ color: 'red' }}>{error}</p>}
            <div>
                <label>Name: </label>
                <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                />
            </div>
            <div style={{ marginTop: '0.5rem' }}>
                <label>Contact Info: </label>
                <textarea
                    value={contactInfo}
                    onChange={(e) => setContactInfo(e.target.value)}
                />
            </div>
            <button type="submit" style={{ marginTop: '1rem' }}>
                {isEditMode ? 'Update Agent' : 'Add Agent'}
            </button>
            {isEditMode && (
                <button type="button" onClick={onCancel} style={{ marginLeft: '0.5rem' }}>
                    Cancel
                </button>
            )}
        </form>
    );
}

export default AgentForm;
