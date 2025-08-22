import React, { useState } from 'react';
import axios from 'axios';

function DiscoveryPage() {
    const [ipRange, setIpRange] = useState('192.168.1.0/24');
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleDiscover = (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setResults([]);

        axios.post('/api/discover/', { ip_range: ipRange })
            .then(response => {
                setResults(response.data);
                setLoading(false);
            })
            .catch(err => {
                console.error('Error discovering devices:', err);
                setError(err.response?.data?.error || 'Failed to start discovery.');
                setLoading(false);
            });
    };

    return (
        <div>
            <h2>Network Discovery</h2>
            <form onSubmit={handleDiscover}>
                <input
                    type="text"
                    value={ipRange}
                    onChange={(e) => setIpRange(e.target.value)}
                    style={{ marginRight: '1rem' }}
                />
                <button type="submit" disabled={loading}>
                    {loading ? 'Scanning...' : 'Scan Network'}
                </button>
            </form>

            {error && <p style={{ color: 'red' }}>{error}</p>}

            {results.length > 0 && (
                <table style={{ marginTop: '2rem', width: '100%' }}>
                    <thead>
                        <tr>
                            <th>IP Address</th>
                            <th>Hostname</th>
                            <th>State</th>
                            <th>Open Ports</th>
                        </tr>
                    </thead>
                    <tbody>
                        {results.map(host => (
                            <tr key={host.ip}>
                                <td>{host.ip}</td>
                                <td>{host.hostname}</td>
                                <td>{host.state}</td>
                                <td>{host.open_ports.map(p => `${p.port}/${p.service}`).join(', ')}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
}

export default DiscoveryPage;
