from django.contrib import admin
from .models import Agent, Tower, Sector, Device

# A simple registration for all models to make them accessible in the admin panel.
admin.site.register(Agent)
admin.site.register(Tower)
admin.site.register(Sector)
admin.site.register(Device)
