from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

# Create a router and register our viewsets with it.
router = DefaultRouter()
router.register(r'agents', views.AgentViewSet)
router.register(r'towers', views.TowerViewSet)
router.register(r'sectors', views.SectorViewSet)
router.register(r'devices', views.DeviceViewSet)

# The API URLs are now determined automatically by the router.
urlpatterns = [
    path('discover/', views.discovery_view, name='discover-devices'),
    path('', include(router.urls)),
]
