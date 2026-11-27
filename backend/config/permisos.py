from rest_framework.permissions import SAFE_METHODS, BasePermission


class EsAdminOSoloLectura(BasePermission):
    """cualquiera puede ver el portafolio, solo el staff puede modificarlo"""

    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True
        return bool(request.user and request.user.is_staff)
