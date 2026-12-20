from django.contrib import admin
from django.urls import include, path
from django.http import JsonResponse

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include("proyectos.urls")),
    path("", lambda request: JsonResponse({"app": "FreeWorks API", "estado": "operativa", "ruta": "/api/proyectos/"})),
]
