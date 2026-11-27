from rest_framework import serializers
from .models import Dashboard

class DashboardSerializer(serializers.ModelSerializer):
    class Meta:
        model = Dashboard
        fields = ['id', 'descripcion', 'imagen']
        # la imagen se valida y se convierte a WebP en la vista
        read_only_fields = ['imagen']
