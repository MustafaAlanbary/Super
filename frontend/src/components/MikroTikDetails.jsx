import React, { useState } from 'react';
import axios from 'axios';

function MikroTikDetails({ deviceId }) {
    const [details, setDetails] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const fetchDetails = () => {
        setLoading(true);
        setError('');
        setDetails(null);
        axios.get(`/api/devices/${deviceId}/mikrotik_details/`)
            .then(response => {
                setDetails(response.data);
                setLoading(false);
            })
            .catch(error => {
                console.error(`Error fetching details for device ${deviceId}:`, error);
                const errorMessage = error.response?.data?.error || 'Failed to load details.';
                setError(errorMessage);
                setLoading(false);
            });
    };

    return (
        <div className="mikrotik-details" style={{ marginTop: '1rem', padding: '1rem', border: '1px solid #555' }}>
            <button onClick={fetchDetails} disabled={loading}>
                {loading ? 'Loading Details...' : 'Fetch MikroTik Details'}
            </button>

            {error && <div style={{ color: 'red', marginTop: '0.5rem' }}>Error: {error}</div>}

            {details && (
                <div style={{ marginTop: '1rem' }}>
                    <h4>System Resources</h4>
                    <ul>
                        <li><strong>Uptime:</strong> {details.resources?.uptime}</li>
                        <li><strong>Version:</strong> {details.resources?.version}</li>
                        <li><strong>CPU Load:</strong> {details.resources?.['cpu-load']}%</li>
                        <li><strong>Free Memory:</strong> {details.resources?.['free-memory']}</li>
                    </ul>
                    <h4>Interfaces</h4>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr>
                                <th style={{border: '1px solid #ddd', padding: '8px'}}>Name</th>
                                <th style={{border: '1px solid #ddd', padding: '8px'}}>Type</th>
                                <th style={{border: '1px solid #ddd', padding: '8px'}}>Running</th>
                                <th style={{border: '1px solid #ddd', padding: '8px'}}>TX BPS</th>
                                <th style={{border: '1px solid #ddd', padding: '8px'}}>RX BPS</th>
                            </tr>
                        </thead>
                        <tbody>
                            {details.interfaces?.map(iface => (
                                <tr key={iface.id}>
                                    <td style={{border: '1px solid #ddd', padding: '8px'}}>{iface.name}</td>
                                    <td style={{border: '1px solid #ddd', padding: '8px'}}>{iface.type}</td>
                                    <td style={{border: '1px solid #ddd', padding: '8px'}}>{iface.running ? 'Yes' : 'No'}</td>
                                    <td style={{border: '1px solid #ddd', padding: '8px'}}>{iface.tx_bps}</td>
                                    <td style={{border: '1px solid #ddd', padding: '8px'}}>{iface.rx_bps}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

export default MikroTikDetails;
