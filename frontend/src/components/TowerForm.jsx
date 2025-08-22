import React, { useState, useEffect } from 'react';
import axios from 'axios';

function TowerForm({ agentId, towerToEdit, onFormSubmit, onCancel }) {
    const [name, setName] = useState('');
    const [location, setLocation] = useState('');
    const [error, setError] = useState('');

    const isEditMode = Boolean(towerToEdit);

    useEffect(() => {
        if (isEditMode) {
            setName(towerToEdit.name);
            setLocation(towerToEdit.location || '');
        } else {
            setName('');
            setLocation('');
        }
    }, [towerToEdit, isEditMode]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!name) {
            setError('Name is required.');
            return;
        }
        setError('');

        const towerData = { name, location, agent: agentId };
        const url = isEditMode ? `/api/towers/${towerToEdit.id}/` : '/api/towers/';
        const method = isEditMode ? 'put' : 'post';

        axios({ method, url, data: towerData })
            .then(response => {
                onFormSubmit(response.data);
            })
            .catch(err => {
                console.error(`Error ${isEditMode ? 'updating' : 'adding'} tower:`, err);
                setError(`Failed to ${isEditMode ? 'update' : 'add'} tower.`);
            });
    };

    return (
        <form onSubmit={handleSubmit} style={{ margin: '1rem 0', padding: '1rem', border: '1px solid #444' }}>
            <h5>{isEditMode ? 'Edit Tower' : 'Add New Tower'}</h5>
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
                <label>Location: </label>
                <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                />
            </div>
            <button type="submit" style={{ marginTop: '1rem' }}>
                {isEditMode ? 'Update Tower' : 'Add Tower'}
            </button>
            {isEditMode && (
                <button type="button" onClick={onCancel} style={{ marginLeft: '0.5rem' }}>
                    Cancel
                </button>
            )}
        </form>
    );
}

export default TowerForm;
