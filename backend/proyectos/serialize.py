from django.core.validators import URLValidator
from django.utils.text import slugify
from rest_framework import serializers

from .models import ProyectoImagen, Proyectos


class ProyectoImagenSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProyectoImagen
        fields = ['id', 'imagen', 'alt', 'orden']


class EnlaceSerializer(serializers.Serializer):
    texto = serializers.CharField(max_length=60)
    # solo enlaces web porque estos valores terminan en el href de un enlace público
    url = serializers.CharField(max_length=500, validators=[URLValidator(schemes=['http', 'https'])])


class ProyectosSerializer(serializers.ModelSerializer):
    imagenes = ProyectoImagenSerializer(many=True, read_only=True)
    stack = serializers.ListField(child=serializers.CharField(max_length=60), required=False)
    arbol = serializers.ListField(child=serializers.CharField(max_length=60), required=False)

    class Meta:
        model = Proyectos
        fields = [
            'id', 'slug', 'titulo', 'resumen', 'descripcion', 'stack',
            'plataformas', 'arbol', 'enlaces', 'imagenes', 'orden',
        ]
        read_only_fields = ['slug', 'orden']

    def validate_enlaces(self, valor):
        enlaces = EnlaceSerializer(data=valor, many=True)
        enlaces.is_valid(raise_exception=True)
        return [dict(enlace) for enlace in enlaces.validated_data]

    def create(self, validated_data):
        validated_data['slug'] = self._slug_libre(validated_data['titulo'])
        return super().create(validated_data)

    def _slug_libre(self, titulo):
        """el slug no cambia al renombrar para no romper los enlaces que ya se compartieron"""
        base = slugify(titulo)[:70] or 'proyecto'
        slug = base
        numero = 2
        while Proyectos.objects.filter(slug=slug).exists():
            slug = f'{base}-{numero}'
            numero += 1
        return slug
