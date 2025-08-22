from django.db import models

class Agent(models.Model):
    """Represents a network agent or reseller."""
    name = models.CharField(max_length=100, unique=True)
    contact_info = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name

class Tower(models.Model):
    """Represents a network tower."""
    name = models.CharField(max_length=100)
    location = models.CharField(max_length=255, blank=True, null=True, help_text="GPS coordinates or physical address")
    agent = models.ForeignKey(Agent, on_delete=models.CASCADE, related_name='towers')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.name} ({self.agent.name})"

class Sector(models.Model):
    """Represents a sector on a tower."""
    name = models.CharField(max_length=100)
    tower = models.ForeignKey(Tower, on_delete=models.CASCADE, related_name='sectors')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.name} ({self.tower.name})"

class Device(models.Model):
    """Represents a network device (e.g., Ubiquiti, MikroTik, Cisco)."""
    DEVICE_TYPES = [
        ('ubiquiti', 'Ubiquiti'),
        ('mikrotik', 'MikroTik'),
        ('cisco', 'Cisco'),
        ('mimosa', 'Mimosa'),
    ]

    name = models.CharField(max_length=100)
    ip_address = models.GenericIPAddressField(unique=True)
    username = models.CharField(max_length=100)
    password = models.CharField(max_length=100) # Note: In production, this should be encrypted.
    device_type = models.CharField(max_length=20, choices=DEVICE_TYPES)
    sector = models.ForeignKey(Sector, on_delete=models.SET_NULL, related_name='devices', blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.name} ({self.ip_address})"
