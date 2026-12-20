"""Entidades y reglas de negocio del panel FreeWorks."""
from datetime import timedelta
from django.core.exceptions import ValidationError
from django.db import models
from django.utils import timezone

class Cliente(models.Model):
    nombre = models.CharField(max_length=120, unique=True)
    email = models.EmailField(blank=True)

    class Meta:
        ordering = ["nombre"]

    def __str__(self):
        return self.nombre


class Proyecto(models.Model):
    class Estado(models.TextChoices):
        PENDIENTE = "PENDIENTE", "Pendiente"
        EN_PROGRESO = "EN_PROGRESO", "En progreso"
        FINALIZADO = "FINALIZADO", "Finalizado"
        ATRASADO = "ATRASADO", "Atrasado"

    class Prioridad(models.TextChoices):
        BAJA = "BAJA", "Baja"
        MEDIA = "MEDIA", "Media"
        ALTA = "ALTA", "Alta"

    cliente = models.ForeignKey(Cliente, on_delete=models.PROTECT, related_name="proyectos")
    titulo = models.CharField(max_length=180)
    descripcion = models.TextField()
    estado = models.CharField(max_length=20, choices=Estado.choices, default=Estado.PENDIENTE)
    prioridad = models.CharField(max_length=10, choices=Prioridad.choices, default=Prioridad.MEDIA)
    fecha_inicio = models.DateField()
    fecha_limite = models.DateField()
    avance_manual = models.PositiveSmallIntegerField(null=True, blank=True)
    creado_en = models.DateTimeField(auto_now_add=True)
    actualizado_en = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["fecha_limite", "-prioridad", "titulo"]

    def clean(self):
        if self.fecha_inicio and self.fecha_limite and self.fecha_limite < self.fecha_inicio:
            raise ValidationError({"fecha_limite": "La fecha límite no puede ser anterior al inicio."})
        if self.avance_manual is not None and not (0 <= self.avance_manual <= 100):
            raise ValidationError({"avance_manual": "El avance debe estar entre 0 y 100."})
        if self.estado == self.Estado.FINALIZADO and self.avance_manual is not None and self.avance_manual < 100:
            raise ValidationError({"avance_manual": "Un proyecto finalizado debe tener avance 100% o automático."})

    @property
    def porcentaje_calculado(self):
        total = self.entregables.count()
        if not total:
            return 0
        return round(100 * self.entregables.filter(entregado=True).count() / total)

    @property
    def porcentaje_avance(self):
        if self.estado == self.Estado.FINALIZADO:
            return 100
        return self.avance_manual if self.avance_manual is not None else self.porcentaje_calculado

    @property
    def estado_visual(self):
        if self.estado == self.Estado.FINALIZADO:
            return self.Estado.FINALIZADO
        if self.fecha_limite < timezone.localdate():
            return self.Estado.ATRASADO
        return self.estado

    @property
    def tiene_alerta(self):
        return self.estado_visual == self.Estado.ATRASADO or self.entregables.filter(
            entregado=False, fecha_entrega__lt=timezone.localdate()
        ).exists()

    def __str__(self):
        return self.titulo


class Entregable(models.Model):
    proyecto = models.ForeignKey(Proyecto, on_delete=models.CASCADE, related_name="entregables")
    titulo = models.CharField(max_length=150)
    descripcion = models.TextField()
    fecha_entrega = models.DateField()
    archivo_simulado = models.CharField(max_length=180, blank=True, help_text="Nombre ficticio. No se sube ningún archivo.")
    entregado = models.BooleanField(default=False)
    creado_en = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["fecha_entrega", "id"]

    @property
    def atrasado(self):
        return not self.entregado and self.fecha_entrega < timezone.localdate()

    def __str__(self):
        return self.titulo


class Comentario(models.Model):
    proyecto = models.ForeignKey(Proyecto, on_delete=models.CASCADE, related_name="comentarios")
    autor = models.CharField(max_length=120)
    texto = models.TextField()
    fecha = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-fecha"]

    def __str__(self):
        return f"{self.autor}: {self.texto[:35]}"
