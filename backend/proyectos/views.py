from django.db.models import Max
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.decorators import action
from rest_framework.exceptions import ValidationError
from rest_framework.parsers import MultiPartParser
from rest_framework.response import Response

from config.imagenes import procesar_imagen
from config.vistas import OrdenableViewSet

from .models import ProyectoImagen, Proyectos
from .serialize import ProyectosSerializer

MAXIMO_IMAGENES = 3


class ProyectosViewSet(OrdenableViewSet):
    queryset = Proyectos.objects.prefetch_related('imagenes')
    serializer_class = ProyectosSerializer

    @action(detail=True, methods=['post'], url_path='imagenes', parser_classes=[MultiPartParser])
    def subir_imagen(self, request, pk=None):
        proyecto = self.get_object()
        archivo = request.FILES.get('imagen')
        if not archivo:
            raise ValidationError({'imagen': 'Falta la imagen.'})
        if proyecto.imagenes.count() >= MAXIMO_IMAGENES:
            raise ValidationError({'imagen': f'Máximo {MAXIMO_IMAGENES} imágenes por proyecto.'})

        ultimo = proyecto.imagenes.aggregate(maximo=Max('orden'))['maximo']
        ProyectoImagen.objects.create(
            proyecto=proyecto,
            imagen=procesar_imagen(archivo, 'proyectos'),
            alt=request.data.get('alt', '')[:255],
            orden=0 if ultimo is None else ultimo + 1,
        )
        return Response(self._actualizado(proyecto.pk), status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['delete'], url_path=r'imagenes/(?P<imagen_id>\d+)')
    def borrar_imagen(self, request, pk=None, imagen_id=None):
        proyecto = self.get_object()
        get_object_or_404(ProyectoImagen, pk=imagen_id, proyecto=proyecto).delete()
        return Response(self._actualizado(proyecto.pk))

    def _actualizado(self, pk):
        # se consulta de nuevo porque la instancia tiene en caché las imágenes anteriores
        return self.get_serializer(self.get_queryset().get(pk=pk)).data
