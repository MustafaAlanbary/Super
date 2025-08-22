"""
This module contains service functions for interacting with network devices.
These services will handle tasks like SSH connections, command execution,
and parsing of device output.
"""
import paramiko
import json
import routeros_api
from netmiko import ConnectHandler
from netmiko.exceptions import NetmikoTimeoutException, NetmikoAuthenticationException
from django.core.exceptions import ValidationError

def get_ubiquiti_stations(device):
    """
    Connects to a Ubiquiti device via SSH and fetches station data using mca-dump.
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

        stdin, stdout, stderr = ssh.exec_command("mca-dump")
        output = stdout.read().decode('utf-8')
        data = json.loads(output)

        station_table = data.get('station_table', [])
        for station in station_table:
            stations.append({
                'mac': station.get('mac'),
                'device_name': station.get('hostname'),
                'signal': station.get('signal'),
                'noise': station.get('noisefloor'),
                'latency': station.get('latency'),
                'distance': station.get('distance'),
                'tx_rate': station.get('tx_rate'),
                'rx_rate': station.get('rx_rate'),
                'tx_bytes': station.get('tx_bytes'),
                'rx_bytes': station.get('rx_bytes'),
                'ccq': station.get('ccq'),
                'connection_time': station.get('uptime'),
                'last_ip': station.get('last_ip'),
            })

    except paramiko.AuthenticationException:
        raise ValidationError(f"Authentication failed for {device.name} ({device.ip_address}). Please check credentials.")
    except Exception as e:
        raise ValidationError(f"Failed to connect to {device.name} ({device.ip_address}): {str(e)}")
    finally:
        if 'ssh' in locals() and ssh.get_transport() is not None:
            ssh.close()

    return stations

def get_mikrotik_details(device):
    """
    Connects to a MikroTik device and fetches system details.
    """
    if device.device_type != 'mikrotik':
        raise ValidationError("This function is only for MikroTik devices.")

    try:
        connection = routeros_api.RouterOsApiPool(
            device.ip_address,
            username=device.username,
            password=device.password,
            plaintext_login=True,
            timeout=10
        )
        api = connection.get_api()

        resources = api.get_resource('/system/resource').get()
        interfaces = api.get_resource('/interface').get()

        monitor_results = api.get_resource('/interface').call('monitor', {'numbers': ','.join([i['.id'] for i in interfaces]), 'once': ''})
        traffic_map = {item['name']: item for item in monitor_results}

        for interface in interfaces:
            traffic_data = traffic_map.get(interface['name'])
            if traffic_data:
                interface['rx_bps'] = traffic_data.get('rx-bits-per-second')
                interface['tx_bps'] = traffic_data.get('tx-bits-per-second')

        connection.disconnect()

        resource_data = resources[0] if resources else {}

        return {
            "resources": resource_data,
            "interfaces": interfaces,
        }

    except routeros_api.exceptions.RouterOsApiConnectionError as e:
        raise ValidationError(f"Connection Error for {device.name}: {e}")
    except routeros_api.exceptions.RouterOsApiError as e:
        raise ValidationError(f"API Error for {device.name}: {e}")
    except Exception as e:
        raise ValidationError(f"An unexpected error occurred for {device.name}: {e}")

def get_cisco_details(device):
    """
    Connects to a Cisco IOS device and fetches system details.
    """
    if device.device_type != 'cisco':
        raise ValidationError("This function is only for Cisco devices.")

    cisco_device = {
        'device_type': 'cisco_ios',
        'host': device.ip_address,
        'username': device.username,
        'password': device.password,
        'secret': device.password, # Assuming enable password is the same
    }

    try:
        with ConnectHandler(**cisco_device) as net_connect:
            version_output = net_connect.send_command('show version', use_textfsm=True)
            interfaces_output = net_connect.send_command('show ip interface brief', use_textfsm=True)

            return {
                "version": version_output[0] if version_output else {},
                "interfaces": interfaces_output,
            }

    except (NetmikoTimeoutException, NetmikoAuthenticationException) as e:
        raise ValidationError(f"Connection Error for {device.name}: {e}")
    except Exception as e:
        raise ValidationError(f"An unexpected error occurred for {device.name}: {e}")
