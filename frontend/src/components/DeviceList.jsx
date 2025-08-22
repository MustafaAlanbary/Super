import React, { useState, useEffect } from 'react';
import axios from 'axios';

import StationList from './StationList';

function DeviceList({ sectorId }) {
    const [devices, setDevices] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [selectedDeviceId, setSelectedDeviceId] = useState(null);

    useEffect(() => {
        if (!sectorId) {
            setDevices([]);
            return;
        }

        setLoading(true);
        setError('');
        axios.get(`/api/devices/?sector=${sectorId}`)
            .then(response => {
                setDevices(response.data);
                setLoading(false);
            })
            .catch(error => {
                console.error(`Error fetching devices for sector ${sectorId}:`, error);
                setError('Failed to load devices.');
                setLoading(false);
            });
    }, [sectorId]);

    const handleDeviceClick = (deviceId) => {
        setSelectedDeviceId(prevId => (prevId === deviceId ? null : deviceId));
    };

    if (!sectorId) {
        return null;
    }

    if (loading) {
        return <div>Loading devices...</div>;
    }

    if (error) {
        return <div style={{ color: 'red' }}>{error}</div>;
    }

    return (
        <div className="device-list">
            <h5>Devices</h5>
            {devices.length > 0 ? (
                <ul>
                    {devices.map(device => (
                        <li key={device.id}>
                            <span onClick={() => handleDeviceClick(device.id)} style={{ cursor: 'pointer' }}>
                                {device.name} ({device.device_type})
                            </span>
                            {/* The StationList will be conditionally rendered here */}
                            {selectedDeviceId === device.id && device.device_type === 'ubiquiti' && (
                                <StationList deviceId={device.id} />
                            )}
                        </li>
                    ))}
                </ul>
            ) : (
                <p>No devices found for this sector.</p>
            )}
        </div>
    );
}

export default DeviceList;
