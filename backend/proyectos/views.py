"""API REST: proyectos, entregables, comentarios, clientes y resumen."""
from django.db.models import Q
from django.utils import timezone
from rest_framework import status, viewsets
from rest_framework.decorators import action, api_view
from rest_framework.response import Response
from .models import Cliente, Comentario, Entregable, Proyecto
from .serializers import ClienteSerializer, ComentarioSerializer, EntregableSerializer, ProyectoSerializer

class ClienteViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Cliente.objects.all()
    serializer_class = ClienteSerializer

class ProyectoViewSet(viewsets.ModelViewSet):
    serializer_class = ProyectoSerializer
    queryset = Proyecto.objects.select_related("cliente").prefetch_related("entregables", "comentarios")

    def get_queryset(self):
        qs = super().get_queryset()
        params = self.request.query_params
        if params.get("cliente"):
            qs = qs.filter(cliente_id=params["cliente"])
        estado = params.get("estado")
        if estado:
            vencido = Q(fecha_limite__lt=timezone.localdate()) & ~Q(estado=Proyecto.Estado.FINALIZADO)
            if estado == Proyecto.Estado.ATRASADO:
                qs = qs.filter(vencido | Q(estado=estado))
            else:
                qs = qs.filter(estado=estado).exclude(vencido)
        if params.get("prioridad"):
            qs = qs.filter(prioridad=params["prioridad"])
        if params.get("buscar"):
            termino = params["buscar"].strip()
            qs = qs.filter(Q(titulo__icontains=termino) | Q(descripcion__icontains=termino) |
                           Q(entregables__titulo__icontains=termino) |
                           Q(entregables__descripcion__icontains=termino)).distinct()
        return qs

    @action(detail=True, methods=["patch"])
    def avance(self, request, pk=None):
        """Modificar el avance y/o estado conservando las validaciones de ProyectoSerializer."""
        proyecto = self.get_object()
        datos = {k: request.data[k] for k in ("avance_manual", "estado") if k in request.data}
        serializador = self.get_serializer(proyecto, data=datos, partial=True)
        serializador.is_valid(raise_exception=True)
        serializador.save()
        return Response(serializador.data)

class EntregableViewSet(viewsets.ModelViewSet):
    serializer_class = EntregableSerializer
    queryset = Entregable.objects.select_related("proyecto")

    def get_queryset(self):
        qs = super().get_queryset()
        if self.request.query_params.get("proyecto"):
            qs = qs.filter(proyecto_id=self.request.query_params["proyecto"])
        return qs

class ComentarioViewSet(viewsets.ModelViewSet):
    serializer_class = ComentarioSerializer
    queryset = Comentario.objects.select_related("proyecto")

    def get_queryset(self):
        qs = super().get_queryset()
        if self.request.query_params.get("proyecto"):
            qs = qs.filter(proyecto_id=self.request.query_params["proyecto"])
        return qs

@api_view(["GET"])
def resumen(request):
    qs = Proyecto.objects.select_related("cliente").prefetch_related("entregables")
    proyectos = list(qs)
    return Response({
        "total": len(proyectos),
        "pendientes": sum(p.estado_visual == Proyecto.Estado.PENDIENTE for p in proyectos),
        "en_progreso": sum(p.estado_visual == Proyecto.Estado.EN_PROGRESO for p in proyectos),
        "finalizados": sum(p.estado_visual == Proyecto.Estado.FINALIZADO for p in proyectos),
        "atrasados": sum(p.estado_visual == Proyecto.Estado.ATRASADO for p in proyectos),
        "avance_promedio": round(sum(p.porcentaje_avance for p in proyectos) / len(proyectos)) if proyectos else 0,
        "alertas": [
            {"proyecto_id": p.id, "proyecto": p.titulo, "cliente": p.cliente.nombre,
             "mensaje": ("Proyecto fuera de plazo" if p.estado_visual == Proyecto.Estado.ATRASADO
                         else "Entregable vencido"), "fecha_limite": str(p.fecha_limite)}
            for p in proyectos if p.tiene_alerta
        ],
    })
