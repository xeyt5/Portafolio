from rest_framework.routers import DefaultRouter

from .views import EstadisticaViewSet, HitoViewSet, VideoViewSet

router = DefaultRouter(trailing_slash=True)
router.include_root_view = False
router.register('social/estadisticas', EstadisticaViewSet)
router.register('social/hitos', HitoViewSet)
router.register('social/videos', VideoViewSet)

urlpatterns = router.urls
