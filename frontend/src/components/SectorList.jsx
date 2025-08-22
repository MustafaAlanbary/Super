import React, { useState, useEffect } from 'react';
import axios from 'axios';

function SectorList({ towerId, onSectorSelect }) {
    const [sectors, setSectors] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!towerId) {
            setSectors([]);
            return;
        }

        setLoading(true);
        setError('');
        axios.get(`/api/sectors/?tower=${towerId}`)
            .then(response => {
                setSectors(response.data);
                setLoading(false);
            })
            .catch(error => {
                console.error(`Error fetching sectors for tower ${towerId}:`, error);
                setError('Failed to load sectors.');
                setLoading(false);
            });
    }, [towerId]);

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
            {sectors.length > 0 ? (
                <ul>
                    {sectors.map(sector => (
                        <li key={sector.id} onClick={() => onSectorSelect(sector.id)} style={{ cursor: 'pointer' }}>
                            {sector.name}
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
