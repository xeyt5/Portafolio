from django.db import transaction
from django.db.models import Max
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response


class OrdenableViewSet(viewsets.ModelViewSet):
    """CRUD para modelos con campo `orden`, lo nuevo se agrega al final y se puede reordenar"""

    lookup_value_regex = r'\d+'

    def perform_create(self, serializer):
        ultimo = self.get_queryset().aggregate(maximo=Max('orden'))['maximo']
        serializer.save(orden=0 if ultimo is None else ultimo + 1)

    @action(detail=False, methods=['post'])
    def reordenar(self, request):
        ids = request.data.get('ids')
        existentes = set(self.get_queryset().values_list('id', flat=True))
        if (
            not isinstance(ids, list)
            or not all(isinstance(identificador, int) for identificador in ids)
            or len(ids) != len(existentes)
            or set(ids) != existentes
        ):
            return Response(
                {'ids': 'Hay que enviar todos los ids una sola vez.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        modelo = self.get_queryset().model
        with transaction.atomic():
            for posicion, identificador in enumerate(ids):
                modelo.objects.filter(id=identificador).update(orden=posicion)

        return Response(self.get_serializer(self.get_queryset(), many=True).data)
