from django.urls import include, path
from rest_framework.routers import DefaultRouter
from .views import ClienteViewSet, ComentarioViewSet, EntregableViewSet, ProyectoViewSet, resumen

router = DefaultRouter()
router.register("clientes", ClienteViewSet, basename="cliente")
router.register("proyectos", ProyectoViewSet, basename="proyecto")
router.register("entregables", EntregableViewSet, basename="entregable")
router.register("comentarios", ComentarioViewSet, basename="comentario")
urlpatterns = [path("resumen/", resumen), path("", include(router.urls))]
