from django.contrib.auth import authenticate
from rest_framework import serializers


class LoginSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField(trim_whitespace=False)

    def validate(self, data):
        user = authenticate(
            username=data.get('username'),
            password=data.get('password')
        )

        # el sitio no tiene cuentas de visitantes, solo entra el admin
        if not user or not user.is_staff:
            raise serializers.ValidationError("Usuario o contraseña incorrectos")

        data['user'] = user
        return data
