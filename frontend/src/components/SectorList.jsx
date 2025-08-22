import React, { useState, useEffect } from 'react';
import axios from 'axios';
import SectorForm from './SectorForm';

function SectorList({ towerId, onSectorSelect }) {
    const [sectors, setSectors] = useState([]);
    const [editingSector, setEditingSector] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const fetchSectors = (currentTowerId) => {
        if (!currentTowerId) {
            setSectors([]);
            return;
        }
        setLoading(true);
        setError('');
        axios.get(`/api/sectors/?tower=${currentTowerId}`)
            .then(response => {
                setSectors(response.data);
                setLoading(false);
            })
            .catch(err => {
                console.error(`Error fetching sectors for tower ${currentTowerId}:`, err);
                setError('Failed to load sectors.');
                setLoading(false);
            });
    };

    useEffect(() => {
        fetchSectors(towerId);
        setEditingSector(null);
    }, [towerId]);

    const handleFormSubmit = (submittedSector) => {
        if (editingSector) {
            setSectors(sectors.map(s => (s.id === submittedSector.id ? submittedSector : s)));
        } else {
            setSectors([...sectors, submittedSector]);
        }
        setEditingSector(null);
    };

    const handleDelete = (sectorId) => {
        if (window.confirm('Are you sure you want to delete this sector?')) {
            axios.delete(`/api/sectors/${sectorId}/`)
                .then(() => {
                    setSectors(sectors.filter(sector => sector.id !== sectorId));
                })
                .catch(err => {
                    console.error('Error deleting sector:', err);
                    alert('Failed to delete sector.');
                });
        }
    };

    if (!towerId) {
        return null;
    }

    if (loading) {
        return <div>Loading sectors...</div>;
    }

    if (error) {
        return <div style={{ color: 'red' }}>{error}</div>;
    }

    return (
        <div className="sector-list">
            <h4>Sectors</h4>
            <SectorForm
                key={editingSector ? editingSector.id : 'add'}
                towerId={towerId}
                sectorToEdit={editingSector}
                onFormSubmit={handleFormSubmit}
                onCancel={() => setEditingSector(null)}
            />
            {sectors.length > 0 ? (
                <ul>
                    {sectors.map(sector => (
                        <li key={sector.id}>
                            <span onClick={() => onSectorSelect(sector.id)} style={{ cursor: 'pointer' }}>
                                {sector.name}
                            </span>
                            <button onClick={() => setEditingSector(sector)} style={{ marginLeft: '1rem' }}>
                                Edit
                            </button>
                            <button onClick={() => handleDelete(sector.id)} style={{ marginLeft: '0.5rem' }}>
                                Delete
                            </button>
                        </li>
                    ))}
                </ul>
            ) : (
                <p>No sectors found for this tower.</p>
            )}
        </div>
    );
}

export default SectorList;
