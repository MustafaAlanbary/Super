"""
This module contains service functions for interacting with network devices.
These services will handle tasks like SSH connections, command execution,
and parsing of device output.
"""
import paramiko
import json
from django.core.exceptions import ValidationError

def get_ubiquiti_stations(device):
    """
    Connects to a Ubiquiti device via SSH and fetches station data using mca-dump.

    Args:
        device (Device): The device object with connection details.

    Returns:
        list: A list of dictionaries, where each dictionary represents a station.
        Returns an empty list if the connection fails or no stations are found.

    Raises:
        ValidationError: If the connection fails due to authentication or other issues.
    """
    if device.device_type != 'ubiquiti':
        raise ValidationError("This function is only for Ubiquiti devices.")

    stations = []
    try:
        ssh = paramiko.SSHClient()
        ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())

        ssh.connect(
            device.ip_address,
            username=device.username,
            password=device.password,
            timeout=10,
            allow_agent=False,
            look_for_keys=False
        )

        # mca-dump provides JSON output which is easier to parse
        stdin, stdout, stderr = ssh.exec_command("mca-dump")

        output = stdout.read().decode('utf-8')
        data = json.loads(output)

        # The station data is in the 'station_table' key
        station_table = data.get('station_table', [])

        for station in station_table:
            # Extracting the details as requested by the user
            # Note: Field names might need adjustment based on the exact AirOS version
            stations.append({
                'mac': station.get('mac'),
                'device_name': station.get('hostname'),
                'signal': station.get('signal'),
                'noise': station.get('noisefloor'),
                'latency': station.get('latency'),
                'distance': station.get('distance'),
                'tx_rate': station.get('tx_rate'),
                'rx_rate': station.get('rx_rate'),
                'tx_mbps': station.get('tx_throughput'), # This might be named differently
                'rx_mbps': station.get('rx_throughput'), # This might be named differently
                'ccq': station.get('ccq'),
                'connection_time': station.get('uptime'),
                'last_ip': station.get('last_ip'),
            })

    except paramiko.AuthenticationException:
        raise ValidationError(f"Authentication failed for {device.name} ({device.ip_address}). Please check credentials.")
    except Exception as e:
        # Catch other exceptions like timeout, connection error, etc.
        raise ValidationError(f"Failed to connect to {device.name} ({device.ip_address}): {str(e)}")
    finally:
        if 'ssh' in locals() and ssh.get_transport() is not None:
            ssh.close()

    return stations
