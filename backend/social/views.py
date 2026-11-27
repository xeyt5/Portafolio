import re

from rest_framework import serializers

from config.vistas import OrdenableViewSet

from .models import Estadistica, Hito, Video

# id de 11 caracteres al final de youtube.com/watch?v=, youtu.be/, /embed/, /shorts/ o el id solo
PATRON_VIDEO = re.compile(
    r'^(?:https?://(?:www\.|m\.)?(?:youtube\.com/(?:watch\?(?:.*&)?v=|embed/|shorts/|live/)|youtu\.be/))?'
    r'([\w-]{11})(?:[?&#/].*)?$'
)


class EstadisticaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Estadistica
        fields = ['id', 'valor', 'texto', 'color', 'orden']
        read_only_fields = ['orden']


class HitoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Hito
        fields = ['id', 'fecha', 'titulo', 'descripcion', 'etiqueta', 'color', 'orden']
        read_only_fields = ['orden']


class VideoSerializer(serializers.ModelSerializer):
    # más largo que el modelo porque también acepta el link completo del video
    youtube_id = serializers.CharField(max_length=300)

    class Meta:
        model = Video
        fields = ['id', 'youtube_id', 'titulo', 'descripcion', 'orden']
        read_only_fields = ['orden']

    def validate_youtube_id(self, valor):
        # este id va dentro de la URL del reproductor, por eso solo se acepta un id válido de 11 caracteres
        coincidencia = PATRON_VIDEO.match(valor.strip())
        if not coincidencia:
            raise serializers.ValidationError('No parece un enlace o id de YouTube válido.')

        youtube_id = coincidencia.group(1)
        repetidos = Video.objects.filter(youtube_id=youtube_id)
        if self.instance:
            repetidos = repetidos.exclude(pk=self.instance.pk)
        if repetidos.exists():
            raise serializers.ValidationError('Ese video ya está en la lista.')
        return youtube_id


class EstadisticaViewSet(OrdenableViewSet):
    queryset = Estadistica.objects.all()
    serializer_class = EstadisticaSerializer


class HitoViewSet(OrdenableViewSet):
    queryset = Hito.objects.all()
    serializer_class = HitoSerializer


class VideoViewSet(OrdenableViewSet):
    queryset = Video.objects.all()
    serializer_class = VideoSerializer
