from rest_framework import viewsets, status, permissions
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.decorators import api_view, permission_classes, action
from rest_framework.response import Response
from django.core.exceptions import ValidationError

from .models import Agent, Tower, Sector, Device
from .serializers import AgentSerializer, TowerSerializer, SectorSerializer, DeviceSerializer
from .services import get_ubiquiti_stations, get_mikrotik_details, get_cisco_details
from .discovery_service import discover_devices

@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def discovery_view(request):
    """
    An endpoint to trigger network discovery.
    Expects a POST request with {"ip_range": "x.x.x.x/xx"}.
    """
    ip_range = request.data.get('ip_range')
    if not ip_range:
        return Response({"error": "ip_range is required."}, status=status.HTTP_400_BAD_REQUEST)

    try:
        discovered_hosts = discover_devices(ip_range)
        return Response(discovered_hosts)
    except ValidationError as e:
        return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)


class AgentViewSet(viewsets.ModelViewSet):
    """
    API endpoint that allows agents to be viewed or edited.
    """
    queryset = Agent.objects.all().order_by('name')
    serializer_class = AgentSerializer
    permission_classes = [permissions.IsAuthenticated]

class TowerViewSet(viewsets.ModelViewSet):
    """
    API endpoint that allows towers to be viewed or edited.
    Supports filtering by agent.
    """
    queryset = Tower.objects.all()
    serializer_class = TowerSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['agent']


class SectorViewSet(viewsets.ModelViewSet):
    """
    API endpoint that allows sectors to be viewed or edited.
    Supports filtering by tower.
    """
    queryset = Sector.objects.all()
    serializer_class = SectorSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['tower']

class DeviceViewSet(viewsets.ModelViewSet):
    """
    API endpoint that allows devices to be viewed.
    Supports filtering by sector.
    """
    queryset = Device.objects.all()
    serializer_class = DeviceSerializer
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['sector']

    @action(detail=True, methods=['get'])
    def stations(self, request, pk=None):
        """
        A custom action to get the list of connected stations for a device.
        """
        device = self.get_object()

        if device.device_type != 'ubiquiti':
            return Response(
                {"error": "This action is only available for Ubiquiti devices."},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            station_data = get_ubiquiti_stations(device)
            return Response(station_data)
        except ValidationError as e:
            error_message = e.messages[0] if hasattr(e, 'messages') and e.messages else str(e)
            return Response({"error": error_message}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({"error": f"An unexpected error occurred: {str(e)}"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    @action(detail=True, methods=['get'])
    def cisco_details(self, request, pk=None):
        """
        A custom action to get detailed information from a Cisco device.
        """
        device = self.get_object()
        if device.device_type != 'cisco':
            return Response(
                {"error": "This action is only available for Cisco devices."},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            details = get_cisco_details(device)
            return Response(details)
        except ValidationError as e:
            error_message = e.messages[0] if hasattr(e, 'messages') and e.messages else str(e)
            return Response({"error": error_message}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({"error": f"An unexpected error occurred: {str(e)}"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    @action(detail=True, methods=['get'])
    def mikrotik_details(self, request, pk=None):
        """
        A custom action to get detailed information from a MikroTik device.
        """
        device = self.get_object()
        if device.device_type != 'mikrotik':
            return Response(
                {"error": "This action is only available for MikroTik devices."},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            details = get_mikrotik_details(device)
            return Response(details)
        except ValidationError as e:
            error_message = e.messages[0] if hasattr(e, 'messages') and e.messages else str(e)
            return Response({"error": error_message}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({"error": f"An unexpected error occurred: {str(e)}"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
