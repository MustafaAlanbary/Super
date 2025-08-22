import React, { useState } from 'react';
import axios from 'axios';

function CiscoDetails({ deviceId }) {
    const [details, setDetails] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const fetchDetails = () => {
        setLoading(true);
        setError('');
        setDetails(null);
        axios.get(`/api/devices/${deviceId}/cisco_details/`)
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
        <div className="cisco-details" style={{ marginTop: '1rem', padding: '1rem', border: '1px solid #555' }}>
            <button onClick={fetchDetails} disabled={loading}>
                {loading ? 'Loading Details...' : 'Fetch Cisco Details'}
            </button>

            {error && <div style={{ color: 'red', marginTop: '0.5rem' }}>Error: {error}</div>}

            {details && (
                <div style={{ marginTop: '1rem', textAlign: 'left' }}>
                    <h4>Version Information</h4>
                    <pre style={{ whiteSpace: 'pre-wrap', background: '#333', padding: '0.5rem' }}>
                        {JSON.stringify(details.version, null, 2)}
                    </pre>

                    <h4>Interfaces</h4>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr>
                                <th style={{border: '1px solid #ddd', padding: '8px'}}>Interface</th>
                                <th style={{border: '1px solid #ddd', padding: '8px'}}>IP Address</th>
                                <th style={{border: '1px solid #ddd', padding: '8px'}}>Status</th>
                                <th style={{border: '1px solid #ddd', padding: '8px'}}>Protocol</th>
                            </tr>
                        </thead>
                        <tbody>
                            {details.interfaces?.map(iface => (
                                <tr key={iface.intf}>
                                    <td style={{border: '1px solid #ddd', padding: '8px'}}>{iface.intf}</td>
                                    <td style={{border: '1px solid #ddd', padding: '8px'}}>{iface.ipaddr}</td>
                                    <td style={{border: '1px solid #ddd', padding: '8px'}}>{iface.status}</td>
                                    <td style={{border: '1px solid #ddd', padding: '8px'}}>{iface.proto}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

export default CiscoDetails;
