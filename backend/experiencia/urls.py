from rest_framework.routers import DefaultRouter

from .views import ExperienciaViewSet

router = DefaultRouter(trailing_slash=True)
router.include_root_view = False
router.register('experiencia', ExperienciaViewSet)

urlpatterns = router.urls
