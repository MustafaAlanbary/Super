from rest_framework import viewsets, status
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.decorators import action
from rest_framework.response import Response
from django.core.exceptions import ValidationError

from .models import Agent, Tower, Sector, Device
from .serializers import AgentSerializer, TowerSerializer, SectorSerializer, DeviceSerializer
from .services import get_ubiquiti_stations

class AgentViewSet(viewsets.ReadOnlyModelViewSet):
    """
    API endpoint that allows agents to be viewed.
    """
    queryset = Agent.objects.all().order_by('name')
    serializer_class = AgentSerializer

class TowerViewSet(viewsets.ReadOnlyModelViewSet):
    """
    API endpoint that allows towers to be viewed.
    Supports filtering by agent.
    """
    queryset = Tower.objects.all()
    serializer_class = TowerSerializer
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['agent']


class SectorViewSet(viewsets.ReadOnlyModelViewSet):
    """
    API endpoint that allows sectors to be viewed.
    Supports filtering by tower.
    """
    queryset = Sector.objects.all()
    serializer_class = SectorSerializer
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['tower']

class DeviceViewSet(viewsets.ReadOnlyModelViewSet):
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
            # A Django ValidationError can hold a list of messages. We'll return the first one.
            error_message = e.messages[0] if hasattr(e, 'messages') and e.messages else str(e)
            return Response({"error": error_message}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            # Catch-all for any other unexpected errors
            return Response({"error": f"An unexpected error occurred: {str(e)}"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
