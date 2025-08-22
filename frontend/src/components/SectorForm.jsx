import React, { useState, useEffect } from 'react';
import axios from 'axios';

function SectorForm({ towerId, sectorToEdit, onFormSubmit, onCancel }) {
    const [name, setName] = useState('');
    const [error, setError] = useState('');

    const isEditMode = Boolean(sectorToEdit);

    useEffect(() => {
        if (isEditMode) {
            setName(sectorToEdit.name);
        } else {
            setName('');
        }
    }, [sectorToEdit, isEditMode]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!name) {
            setError('Name is required.');
            return;
        }
        setError('');

        const sectorData = { name, tower: towerId };
        const url = isEditMode ? `/api/sectors/${sectorToEdit.id}/` : '/api/sectors/';
        const method = isEditMode ? 'put' : 'post';

        axios({ method, url, data: sectorData })
            .then(response => {
                onFormSubmit(response.data);
            })
            .catch(err => {
                console.error(`Error ${isEditMode ? 'updating' : 'adding'} sector:`, err);
                setError(`Failed to ${isEditMode ? 'update' : 'add'} sector.`);
            });
    };

    return (
        <form onSubmit={handleSubmit} style={{ margin: '1rem 0', padding: '1rem', border: '1px solid #444' }}>
            <h5>{isEditMode ? 'Edit Sector' : 'Add New Sector'}</h5>
            {error && <p style={{ color: 'red' }}>{error}</p>}
            <div>
                <label>Name: </label>
                <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                />
            </div>
            <button type="submit" style={{ marginTop: '1rem' }}>
                {isEditMode ? 'Update Sector' : 'Add Sector'}
            </button>
            {isEditMode && (
                <button type="button" onClick={onCancel} style={{ marginLeft: '0.5rem' }}>
                    Cancel
                </button>
            )}
        </form>
    );
}

export default SectorForm;
