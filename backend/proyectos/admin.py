from django.contrib import admin
from .models import Cliente, Comentario, Entregable, Proyecto

@admin.register(Cliente)
class ClienteAdmin(admin.ModelAdmin):
    list_display = ("nombre", "email")
    search_fields = ("nombre",)

class EntregableInline(admin.TabularInline):
    model = Entregable
    extra = 0

@admin.register(Proyecto)
class ProyectoAdmin(admin.ModelAdmin):
    list_display = ("titulo", "cliente", "estado", "prioridad", "fecha_limite", "porcentaje_avance")
    list_filter = ("estado", "prioridad", "cliente")
    search_fields = ("titulo", "descripcion")
    inlines = [EntregableInline]

admin.site.register(Comentario)
admin.site.register(Entregable)
