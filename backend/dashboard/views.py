from rest_framework import status
from rest_framework.decorators import api_view, parser_classes
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response

from config.imagenes import procesar_imagen

from .models import Dashboard
from .serialize import DashboardSerializer

# Create your views here.

def get_dashboard():
    dashboard = Dashboard.objects.first()
    if not dashboard:
        dashboard = Dashboard.objects.create(descripcion="")
    return dashboard

@api_view(['GET'])
def dashboard_list(request):
    dashboard = get_dashboard()
    serializer = DashboardSerializer(dashboard, context={'request': request})
    return Response({
        "status": True,
        "data": {
            "dashboard": serializer.data
        }
    }, status=status.HTTP_200_OK)

@api_view(['PATCH'])
@parser_classes([MultiPartParser, FormParser, JSONParser])
def dashboard_update(request):
    dashboard = get_dashboard()

    datos = {}
    if 'descripcion' in request.data:
        datos['descripcion'] = request.data['descripcion']

    serializer = DashboardSerializer(dashboard, data=datos, partial=True, context={'request': request})
    serializer.is_valid(raise_exception=True)

    # la imagen anterior se borra solo cuando la nueva ya se guardó
    image_file = request.FILES.get('imagen')
    if image_file:
        anterior = dashboard.imagen
        ruta = procesar_imagen(image_file, 'dashboards')
        if anterior:
            anterior.storage.delete(anterior.name)
        dashboard.imagen = ruta

    serializer.save()
    return Response({
        "status": True,
        "data": {
            "dashboard": serializer.data
        }
    }, status=status.HTTP_200_OK)
