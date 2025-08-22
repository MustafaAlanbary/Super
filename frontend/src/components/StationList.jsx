import React, { useState } from 'react';
import axios from 'axios';

function StationList({ deviceId }) {
    const [stations, setStations] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const fetchStations = () => {
        setLoading(true);
        setError('');
        setStations([]);
        axios.get(`/api/devices/${deviceId}/stations/`)
            .then(response => {
                setStations(response.data);
                setLoading(false);
            })
            .catch(error => {
                console.error(`Error fetching stations for device ${deviceId}:`, error);
                const errorMessage = error.response?.data?.error || 'Failed to load stations.';
                setError(errorMessage);
                setLoading(false);
            });
    };

    return (
        <div className="station-list" style={{ marginTop: '1rem', padding: '1rem', border: '1px solid #555' }}>
            <button onClick={fetchStations} disabled={loading}>
                {loading ? 'Loading...' : 'Fetch Live Stations'}
            </button>

            {error && <div style={{ color: 'red', marginTop: '0.5rem' }}>Error: {error}</div>}

            {stations.length > 0 && (
                <table style={{ width: '100%', marginTop: '1rem', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr>
                            <th style={{border: '1px solid #ddd', padding: '8px'}}>MAC</th>
                            <th style={{border: '1px solid #ddd', padding: '8px'}}>Name</th>
                            <th style={{border: '1px solid #ddd', padding: '8px'}}>Signal</th>
                            <th style={{border: '1px solid #ddd', padding: '8px'}}>CCQ</th>
                            <th style={{border: '1px solid #ddd', padding: '8px'}}>TX Bytes</th>
                            <th style={{border: '1px solid #ddd', padding: '8px'}}>RX Bytes</th>
                        </tr>
                    </thead>
                    <tbody>
                        {stations.map((station, index) => (
                            <tr key={station.mac || index}>
                                <td style={{border: '1px solid #ddd', padding: '8px'}}>{station.mac}</td>
                                <td style={{border: '1px solid #ddd', padding: '8px'}}>{station.device_name}</td>
                                <td style={{border: '1px solid #ddd', padding: '8px'}}>{station.signal}</td>
                                <td style={{border: '1px solid #ddd', padding: '8px'}}>{station.ccq}</td>
                                <td style={{border: '1px solid #ddd', padding: '8px'}}>{station.tx_bytes}</td>
                                <td style={{border: '1px solid #ddd', padding: '8px'}}>{station.rx_bytes}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
}

export default StationList;
