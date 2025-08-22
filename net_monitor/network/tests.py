from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from unittest.mock import patch
from django.core.exceptions import ValidationError
from django.contrib.auth.models import User

from .models import Device, Sector, Tower, Agent

class AgentAPITest(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(username='testuser', password='testpassword')
        self.client.login(username='testuser', password='testpassword')
        self.agent = Agent.objects.create(name="Test Agent")

    def test_create_agent(self):
        """
        Ensure we can create a new agent object.
        """
        url = reverse('agent-list')
        data = {'name': 'New Test Agent', 'contact_info': 'new@test.com'}
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Agent.objects.count(), 2)
        self.assertEqual(Agent.objects.latest('id').name, 'New Test Agent')

    def test_delete_agent(self):
        """
        Ensure we can delete an agent object.
        """
        url = reverse('agent-detail', kwargs={'pk': self.agent.pk})
        response = self.client.delete(url)
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertEqual(Agent.objects.count(), 0)

    def test_update_agent(self):
        """
        Ensure we can update an existing agent object.
        """
        url = reverse('agent-detail', kwargs={'pk': self.agent.pk})
        data = {'name': 'Updated Test Agent'}
        response = self.client.put(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.agent.refresh_from_db()
        self.assertEqual(self.agent.name, 'Updated Test Agent')

    def test_unauthenticated_user_cannot_create_agent(self):
        """
        Ensure unauthenticated users cannot create agents.
        """
        self.client.logout()
        url = reverse('agent-list')
        data = {'name': 'Unauthorized Agent'}
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)


class MikroTikAPITest(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(username='testuser', password='testpassword')
        self.client.login(username='testuser', password='testpassword')
        agent = Agent.objects.create(name="Test Agent")
        tower = Tower.objects.create(name="Test Tower", agent=agent)
        sector = Sector.objects.create(name="Test Sector", tower=tower)
        self.mikrotik_device = Device.objects.create(
            name="MikroTik-1",
            ip_address="10.0.0.2",
            username="admin",
            password="",
            device_type="mikrotik",
            sector=sector
        )

    @patch('network.views.get_mikrotik_details')
    def test_get_mikrotik_details_success(self, mock_get_details):
        """
        Test successfully fetching details from a MikroTik device.
        """
        mock_get_details.return_value = {
            "resources": {"version": "7.1"},
            "interfaces": [{'name': 'ether1', 'tx_bps': '1000', 'rx_bps': '2000'}]
        }
        url = reverse('device-mikrotik-details', kwargs={'pk': self.mikrotik_device.pk})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['interfaces'][0]['tx_bps'], "1000")
        mock_get_details.assert_called_once_with(self.mikrotik_device)


class CiscoAPITest(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(username='testuser', password='testpassword')
        self.client.login(username='testuser', password='testpassword')
        agent = Agent.objects.create(name="Test Agent")
        tower = Tower.objects.create(name="Test Tower", agent=agent)
        sector = Sector.objects.create(name="Test Sector", tower=tower)
        self.cisco_device = Device.objects.create(
            name="Cisco-1",
            ip_address="10.0.0.3",
            username="cisco",
            password="cisco",
            device_type="cisco",
            sector=sector
        )

    @patch('network.views.get_cisco_details')
    def test_get_cisco_details_success(self, mock_get_details):
        """
        Test successfully fetching details from a Cisco device.
        """
        mock_get_details.return_value = {"version": {"version": "15.2"}, "interfaces": []}
        url = reverse('device-cisco-details', kwargs={'pk': self.cisco_device.pk})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['version']['version'], "15.2")
        mock_get_details.assert_called_once_with(self.cisco_device)


class DiscoveryAPITest(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(username='testuser', password='testpassword')
        self.client.login(username='testuser', password='testpassword')
        self.url = reverse('discover-devices')

    @patch('network.views.discover_devices')
    def test_discovery_success(self, mock_discover):
        """
        Test that the discovery endpoint successfully calls the service and returns data.
        """
        mock_discover.return_value = [{'ip': '192.168.1.100', 'open_ports': [22]}]
        data = {'ip_range': '192.168.1.0/24'}
        response = self.client.post(self.url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['ip'], '192.168.1.100')
        mock_discover.assert_called_once_with('192.168.1.0/24')

    def test_discovery_missing_ip_range(self):
        """
        Test that the endpoint returns a 400 error if ip_range is not provided.
        """
        data = {}
        response = self.client.post(self.url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)


class DeviceStationsAPITest(APITestCase):
    def setUp(self):
        """Set up the data for the tests."""
        agent = Agent.objects.create(name="Test Agent")
        tower = Tower.objects.create(name="Test Tower", agent=agent)
        sector = Sector.objects.create(name="Test Sector", tower=tower)

        self.ubiquiti_device = Device.objects.create(
            name="UBNT-1",
            ip_address="10.0.0.1",
            username="ubnt",
            password="ubnt",
            device_type="ubiquiti",
            sector=sector
        )

        self.mikrotik_device = Device.objects.create(
            name="MikroTik-1",
            ip_address="10.0.0.2",
            username="admin",
            password="",
            device_type="mikrotik",
            sector=sector
        )

    @patch('network.views.get_ubiquiti_stations')
    def test_get_stations_success(self, mock_get_stations):
        """
        Test the happy path: successfully fetching stations from a Ubiquiti device.
        """
        # Configure the mock to return sample data
        mock_get_stations.return_value = [
            {'mac': '00:11:22:33:44:55', 'signal': -55, 'tx_bytes': 100, 'rx_bytes': 200},
            {'mac': 'AA:BB:CC:DD:EE:FF', 'signal': -65, 'tx_bytes': 300, 'rx_bytes': 400},
        ]

        url = reverse('device-stations', kwargs={'pk': self.ubiquiti_device.pk})
        response = self.client.get(url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 2)
        self.assertEqual(response.data[0]['tx_bytes'], 100)
        mock_get_stations.assert_called_once_with(self.ubiquiti_device)

    def test_get_stations_for_non_ubiquiti_device(self):
        """
        Test that the endpoint returns an error for non-Ubiquiti devices.
        """
        url = reverse('device-stations', kwargs={'pk': self.mikrotik_device.pk})
        response = self.client.get(url)

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('error', response.data)
        self.assertEqual(response.data['error'], "This action is only available for Ubiquiti devices.")

    @patch('network.views.get_ubiquiti_stations')
    def test_get_stations_service_error(self, mock_get_stations):
        """
        Test how the endpoint handles errors from the service layer (e.g., connection failed).
        """
        # Configure the mock to raise a ValidationError
        error_message = "Authentication failed."
        mock_get_stations.side_effect = ValidationError(error_message)

        url = reverse('device-stations', kwargs={'pk': self.ubiquiti_device.pk})
        response = self.client.get(url)

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('error', response.data)
        self.assertEqual(response.data['error'], error_message)
        mock_get_stations.assert_called_once_with(self.ubiquiti_device)
