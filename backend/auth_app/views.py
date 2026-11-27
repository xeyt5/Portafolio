from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.permissions import AllowAny, IsAdminUser, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

from .serializers import LoginSerializer


def datos_usuario(user):
    return {
        'id': user.id,
        'email': user.email,
        'username': user.username,
        'is_staff': user.is_staff,
        'is_superuser': user.is_superuser,
    }


class loginView(APIView):
    # sin autenticación para que un token vencido guardado en el navegador no bloquee el login
    authentication_classes = []
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'login'

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        user = serializer.validated_data['user']
        token, _ = Token.objects.get_or_create(user=user)

        return Response({
            'token': token.key,
            'user': datos_usuario(user),
        })


class MeView(APIView):
    """revisa que el token guardado en el frontend siga siendo de un admin"""

    permission_classes = [IsAdminUser]

    def get(self, request):
        return Response({'user': datos_usuario(request.user)})


class LogoutView(APIView):
    """invalida el token al cerrar sesión para que ya no se pueda reutilizar"""

    permission_classes = [IsAuthenticated]

    def post(self, request):
        request.auth.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
