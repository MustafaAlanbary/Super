import React, { useState, useEffect } from 'react';
import axios from 'axios';
import StationList from './StationList';
import MikroTikDetails from './MikroTikDetails';
import CiscoDetails from './CiscoDetails';
import DeviceForm from './DeviceForm';

function DeviceList({ sectorId }) {
    const [devices, setDevices] = useState([]);
    const [editingDevice, setEditingDevice] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [selectedDeviceId, setSelectedDeviceId] = useState(null);

    const fetchDevices = (currentSectorId) => {
        if (!currentSectorId) {
            setDevices([]);
            return;
        }
        setLoading(true);
        setError('');
        axios.get(`/api/devices/?sector=${currentSectorId}`)
            .then(response => {
                setDevices(response.data);
                setLoading(false);
            })
            .catch(err => {
                console.error(`Error fetching devices for sector ${currentSectorId}:`, err);
                setError('Failed to load devices.');
                setLoading(false);
            });
    };

    useEffect(() => {
        fetchDevices(sectorId);
        setEditingDevice(null);
    }, [sectorId]);

    const handleFormSubmit = (submittedDevice) => {
        if (editingDevice) {
            setDevices(devices.map(d => (d.id === submittedDevice.id ? submittedDevice : d)));
        } else {
            setDevices([...devices, submittedDevice]);
        }
        setEditingDevice(null);
    };

    const handleDelete = (deviceId) => {
        if (window.confirm('Are you sure you want to delete this device?')) {
            axios.delete(`/api/devices/${deviceId}/`)
                .then(() => {
                    setDevices(devices.filter(device => device.id !== deviceId));
                })
                .catch(err => {
                    console.error('Error deleting device:', err);
                    alert('Failed to delete device.');
                });
        }
    };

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
            <DeviceForm
                key={editingDevice ? editingDevice.id : 'add'}
                sectorId={sectorId}
                deviceToEdit={editingDevice}
                onFormSubmit={handleFormSubmit}
                onCancel={() => setEditingDevice(null)}
            />
            {devices.length > 0 ? (
                <ul>
                    {devices.map(device => (
                        <li key={device.id}>
                            <span onClick={() => handleDeviceClick(device.id)} style={{ cursor: 'pointer', fontWeight: 'bold' }}>
                                {device.name} ({device.device_type})
                            </span>

                            {device.device_type === 'mikrotik' && (
                                <a href={`winbox://${device.username}@${device.ip_address}`} style={{ marginLeft: '1rem' }}>
                                    Open Winbox
                                </a>
                            )}

                             <button onClick={() => setEditingDevice(device)} style={{ marginLeft: '1rem' }}>
                                Edit
                            </button>
                            <button onClick={() => handleDelete(device.id)} style={{ marginLeft: '0.5rem' }}>
                                Delete
                            </button>

                            {selectedDeviceId === device.id && device.device_type === 'ubiquiti' && (
                                <StationList deviceId={device.id} />
                            )}
                            {selectedDeviceId === device.id && device.device_type === 'mikrotik' && (
                                <MikroTikDetails deviceId={device.id} />
                            )}
                            {selectedDeviceId === device.id && device.device_type === 'cisco' && (
                                <CiscoDetails deviceId={device.id} />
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
