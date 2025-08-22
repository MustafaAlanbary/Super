from django.core.management.base import BaseCommand
from network.models import Agent, Tower, Sector, Device

class Command(BaseCommand):
    help = 'Seeds the database with initial data for testing'

    def handle(self, *args, **kwargs):
        self.stdout.write('Deleting old data...')
        # Clear existing data to avoid duplicates
        Agent.objects.all().delete()
        Tower.objects.all().delete()
        Sector.objects.all().delete()
        Device.objects.all().delete()

        self.stdout.write('Creating new data...')

        # Create an Agent
        agent = Agent.objects.create(name='Test Agent', contact_info='test@agent.com')
        self.stdout.write(f'Created agent: {agent.name}')

        # Create a Tower
        tower = Tower.objects.create(name='Main Tower', location='123.456, 789.012', agent=agent)
        self.stdout.write(f'Created tower: {tower.name}')

        # Create a Sector
        sector = Sector.objects.create(name='North Sector', tower=tower)
        self.stdout.write(f'Created sector: {sector.name}')

        # Create a Ubiquiti Device
        device = Device.objects.create(
            name='UBNT-North-1',
            ip_address='192.168.1.20',
            username='ubnt',
            password='ubnt',
            device_type='ubiquiti',
            sector=sector
        )
        self.stdout.write(f'Created device: {device.name}')

        # Create a non-Ubiquiti device for testing the guard clause
        non_ubnt_device = Device.objects.create(
            name='MikroTik-Core',
            ip_address='192.168.1.1',
            username='admin',
            password='password',
            device_type='mikrotik',
            sector=sector
        )
        self.stdout.write(f'Created device: {non_ubnt_device.name}')

        self.stdout.write(self.style.SUCCESS('Successfully seeded the database.'))
