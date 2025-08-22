from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from unittest.mock import patch
from django.core.exceptions import ValidationError

from .models import Device, Sector, Tower, Agent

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
            {'mac': '00:11:22:33:44:55', 'signal': -55},
            {'mac': 'AA:BB:CC:DD:EE:FF', 'signal': -65},
        ]

        url = reverse('device-stations', kwargs={'pk': self.ubiquiti_device.pk})
        response = self.client.get(url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 2)
        self.assertEqual(response.data[0]['mac'], '00:11:22:33:44:55')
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
