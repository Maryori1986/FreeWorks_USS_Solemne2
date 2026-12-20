"""Serializadores con validación y relaciones del panel de proyectos."""
from rest_framework import serializers
from .models import Cliente, Comentario, Entregable, Proyecto

class ClienteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Cliente
        fields = ["id", "nombre", "email"]

class EntregableSerializer(serializers.ModelSerializer):
    atrasado = serializers.BooleanField(read_only=True)
    class Meta:
        model = Entregable
        fields = ["id", "proyecto", "titulo", "descripcion", "fecha_entrega", "archivo_simulado", "entregado", "atrasado"]
        extra_kwargs = {"descripcion": {"min_length": 5}}

    def validate(self, attrs):
        if len(attrs.get("titulo", getattr(self.instance, "titulo", "")).strip()) < 3:
            raise serializers.ValidationError({"titulo": "Escribe al menos 3 caracteres."})
        return attrs

class ComentarioSerializer(serializers.ModelSerializer):
    class Meta:
        model = Comentario
        fields = ["id", "proyecto", "autor", "texto", "fecha"]
        read_only_fields = ["fecha"]
        extra_kwargs = {"autor": {"min_length": 2}}

    def validate_texto(self, texto):
        if len(texto.strip()) < 3:
            raise serializers.ValidationError("Escribe un comentario más descriptivo.")
        return texto

class ProyectoSerializer(serializers.ModelSerializer):
    nombre_cliente = serializers.CharField(source="cliente.nombre", read_only=True)
    entregables = EntregableSerializer(many=True, read_only=True)
    comentarios = ComentarioSerializer(many=True, read_only=True)
    porcentaje_calculado = serializers.IntegerField(read_only=True)
    porcentaje_avance = serializers.IntegerField(read_only=True)
    estado_visual = serializers.CharField(read_only=True)
    tiene_alerta = serializers.BooleanField(read_only=True)

    class Meta:
        model = Proyecto
        fields = ["id", "cliente", "nombre_cliente", "titulo", "descripcion", "estado", "estado_visual",
                  "prioridad", "fecha_inicio", "fecha_limite", "avance_manual", "porcentaje_calculado",
                  "porcentaje_avance", "tiene_alerta", "entregables", "comentarios", "creado_en"]
        read_only_fields = ["creado_en"]

    def validate(self, attrs):
        inicio = attrs.get("fecha_inicio", getattr(self.instance, "fecha_inicio", None))
        limite = attrs.get("fecha_limite", getattr(self.instance, "fecha_limite", None))
        if inicio and limite and limite < inicio:
            raise serializers.ValidationError({"fecha_limite": "Debe ser igual o posterior a la fecha de inicio."})
        estado = attrs.get("estado", getattr(self.instance, "estado", Proyecto.Estado.PENDIENTE))
        # El cierre vale 100 % por definición. Al reabrir se recalculan las entregas.
        if estado != Proyecto.Estado.FINALIZADO and self.instance and self.instance.estado == Proyecto.Estado.FINALIZADO:
            attrs["avance_manual"] = None
        avance = attrs.get("avance_manual", getattr(self.instance, "avance_manual", None))
        if avance is not None and not (0 <= avance <= 100):
            raise serializers.ValidationError({"avance_manual": "El avance debe estar entre 0 y 100%."})
        if estado == Proyecto.Estado.FINALIZADO and avance is not None and avance < 100:
            raise serializers.ValidationError({"avance_manual": "Para finalizar, indica 100% o deja el avance en automático."})
        if estado == Proyecto.Estado.FINALIZADO:
            attrs["avance_manual"] = None
        if len(attrs.get("titulo", getattr(self.instance, "titulo", "")).strip()) < 3:
            raise serializers.ValidationError({"titulo": "Escribe al menos 3 caracteres."})
        if len(attrs.get("descripcion", getattr(self.instance, "descripcion", "")).strip()) < 10:
            raise serializers.ValidationError({"descripcion": "Escribe al menos 10 caracteres."})
        return attrs
