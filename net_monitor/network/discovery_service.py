import nmap
from django.core.exceptions import ValidationError

def discover_devices(ip_range: str):
    """
    Scans the given IP range for active hosts and common network device ports.

    Args:
        ip_range (str): The network range to scan (e.g., '192.168.1.0/24').

    Returns:
        list: A list of dictionaries, where each dictionary represents a discovered host.
    """
    nm = nmap.PortScanner()
    discovered_hosts = []

    try:
        # -sS: TCP SYN scan
        # -p: Specify ports
        # We scan for common ports for SSH, HTTP/S, MikroTik API/Winbox
        common_ports = '22,80,443,8291,8728'
        nm.scan(hosts=ip_range, arguments=f'-sS -p {common_ports}')

        for host in nm.all_hosts():
            host_info = {
                'ip': host,
                'hostname': nm[host].hostname(),
                'state': nm[host].state(),
                'open_ports': []
            }

            if 'tcp' in nm[host]:
                for port, port_info in nm[host]['tcp'].items():
                    if port_info['state'] == 'open':
                        host_info['open_ports'].append({
                            'port': port,
                            'service': port_info['name']
                        })

            discovered_hosts.append(host_info)

    except nmap.PortScannerError as e:
        raise ValidationError(f"Nmap scan failed: {e}. Ensure nmap is installed and you have sufficient privileges.")
    except Exception as e:
        raise ValidationError(f"An unexpected error occurred during discovery: {e}")

    return discovered_hosts
