import React, { useState, useEffect } from 'react';
import axios from 'axios';

const DEVICE_TYPES = [
    ['ubiquiti', 'Ubiquiti'],
    ['mikrotik', 'MikroTik'],
    ['cisco', 'Cisco'],
    ['mimosa', 'Mimosa'],
];

function DeviceForm({ sectorId, deviceToEdit, onFormSubmit, onCancel }) {
    const [name, setName] = useState('');
    const [ipAddress, setIpAddress] = useState('');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [deviceType, setDeviceType] = useState(DEVICE_TYPES[0][0]);
    const [error, setError] = useState('');

    const isEditMode = Boolean(deviceToEdit);

    useEffect(() => {
        if (isEditMode) {
            setName(deviceToEdit.name);
            setIpAddress(deviceToEdit.ip_address);
            setUsername(deviceToEdit.username);
            setPassword(deviceToEdit.password);
            setDeviceType(deviceToEdit.device_type);
        } else {
            setName('');
            setIpAddress('');
            setUsername('');
            setPassword('');
            setDeviceType(DEVICE_TYPES[0][0]);
        }
    }, [deviceToEdit, isEditMode]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!name || !ipAddress) {
            setError('Name and IP Address are required.');
            return;
        }
        setError('');

        const deviceData = {
            name,
            ip_address: ipAddress,
            username,
            password,
            device_type: deviceType,
            sector: sectorId,
        };

        const url = isEditMode ? `/api/devices/${deviceToEdit.id}/` : '/api/devices/';
        const method = isEditMode ? 'put' : 'post';

        axios({ method, url, data: deviceData })
            .then(response => {
                onFormSubmit(response.data);
            })
            .catch(err => {
                console.error(`Error ${isEditMode ? 'updating' : 'adding'} device:`, err);
                setError(`Failed to ${isEditMode ? 'update' : 'add'} device.`);
            });
    };

    return (
        <form onSubmit={handleSubmit} style={{ margin: '1rem 0', padding: '1rem', border: '1px solid #444' }}>
            <h6>{isEditMode ? 'Edit Device' : 'Add New Device'}</h6>
            {error && <p style={{ color: 'red' }}>{error}</p>}
            <div><label>Name: </label><input type="text" value={name} onChange={(e) => setName(e.target.value)} /></div>
            <div><label>IP Address: </label><input type="text" value={ipAddress} onChange={(e) => setIpAddress(e.target.value)} /></div>
            <div><label>Username: </label><input type="text" value={username} onChange={(e) => setUsername(e.target.value)} /></div>
            <div><label>Password: </label><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} /></div>
            <div>
                <label>Type: </label>
                <select value={deviceType} onChange={(e) => setDeviceType(e.target.value)}>
                    {DEVICE_TYPES.map(([value, label]) => (
                        <option key={value} value={value}>{label}</option>
                    ))}
                </select>
            </div>
            <button type="submit" style={{ marginTop: '1rem' }}>
                {isEditMode ? 'Update Device' : 'Add Device'}
            </button>
            {isEditMode && (
                <button type="button" onClick={onCancel} style={{ marginLeft: '0.5rem' }}>
                    Cancel
                </button>
            )}
        </form>
    );
}

export default DeviceForm;
