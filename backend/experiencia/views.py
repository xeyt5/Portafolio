from rest_framework import serializers

from config.vistas import OrdenableViewSet

from .models import Experiencia


class ExperienciaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Experiencia
        fields = ['id', 'titulo', 'empresa', 'periodo', 'descripcion', 'orden']
        read_only_fields = ['orden']


class ExperienciaViewSet(OrdenableViewSet):
    queryset = Experiencia.objects.all()
    serializer_class = ExperienciaSerializer
