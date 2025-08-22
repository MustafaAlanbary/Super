import asyncio
from django.core.management.base import BaseCommand
from network.models import Device
from network.telegram_service import send_telegram_message

class Command(BaseCommand):
    help = 'Simulates checking network health and sends alerts for devices with issues.'

    def handle(self, *args, **kwargs):
        self.stdout.write('Starting network health check...')

        # Find the first Ubiquiti device to check
        ubiquiti_device = Device.objects.filter(device_type='ubiquiti').first()

        if not ubiquiti_device:
            self.stdout.write(self.style.WARNING('No Ubiquiti devices found to check.'))
            return

        # --- Simulation ---
        # In a real scenario, we would connect to the device and get live data.
        # For now, we simulate finding a problem.
        simulated_ccq = 85  # Simulate a low CCQ
        ccq_threshold = 90

        self.stdout.write(f"Checking device: {ubiquiti_device.name}...")
        self.stdout.write(f"Simulated CCQ: {simulated_ccq}% (Threshold: {ccq_threshold}%)")

        if simulated_ccq < ccq_threshold:
            self.stdout.write(self.style.ERROR(f'Issue detected for device {ubiquiti_device.name}: CCQ is below threshold!'))

            # This is the task for the *next* step, but we can prepare for it.
            message = f"⚠️ ALERTA: Problema detectado en {ubiquiti_device.name}!\n\nCCQ: {simulated_ccq}%\nIP: {ubiquiti_device.ip_address}"

            # We will call the async function from our sync management command
            self.stdout.write("Sending alert to Telegram...")
            asyncio.run(send_telegram_message(message))

        else:
            self.stdout.write(self.style.SUCCESS(f'Device {ubiquiti_device.name} is healthy.'))

        self.stdout.write(self.style.SUCCESS('Network health check simulation complete.'))
