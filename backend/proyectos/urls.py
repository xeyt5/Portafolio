from rest_framework.routers import DefaultRouter

from .views import ProyectosViewSet

router = DefaultRouter(trailing_slash=True)
router.include_root_view = False
router.register('proyectos', ProyectosViewSet)

urlpatterns = router.urls
