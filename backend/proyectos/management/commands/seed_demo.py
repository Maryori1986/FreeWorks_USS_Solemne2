"""Crea datos ilustrativos idempotentes para el MVP y la demostración USS."""
from datetime import timedelta
from django.core.management.base import BaseCommand
from django.utils import timezone
from proyectos.models import Cliente, Comentario, Entregable, Proyecto

class Command(BaseCommand):
    help = "Carga clientes, proyectos, entregables y comentarios de demostración."

    def handle(self, *args, **options):
        if Proyecto.objects.exists():
            self.stdout.write("Ya existen proyectos: no se duplicaron los datos de demostración.")
            return
        hoy = timezone.localdate()
        clientes = [Cliente.objects.get_or_create(nombre=n,defaults={"email":e})[0] for n,e in [
            ("Nova Studio", "hola@novastudio.example"),
            ("Andes Digital", "contacto@andesdigital.example"),
            ("Pixel & Co.", "equipo@pixel.example"),
            ("Alto Norte", "proyectos@altonorte.example"),
            ("Lumen Labs", "soporte@lumenlabs.example"),
        ]]
        casos = [
            ("Rediseño de identidad visual", 0, "EN_PROGRESO", "ALTA", 16, 42, 2, 4),
            ("Landing de campaña estacional", 1, "EN_PROGRESO", "ALTA", 7, 17, 1, 3),
            ("Optimización de sitio e-commerce", 2, "PENDIENTE", "MEDIA", 3, 23, 0, 3),
            ("Automatización de correos", 3, "EN_PROGRESO", "MEDIA", 22, 13, 2, 3),
            ("Producción de contenidos", 4, "FINALIZADO", "BAJA", 58, -4, 3, 3),
            ("Auditoría UX de plataforma", 1, "EN_PROGRESO", "ALTA", 34, -3, 1, 4),
            ("App de reservas responsiva", 0, "PENDIENTE", "ALTA", 2, 35, 0, 4),
            ("Panel de métricas", 3, "EN_PROGRESO", "MEDIA", 12, 28, 2, 5),
            ("Kit de marca digital", 2, "FINALIZADO", "BAJA", 46, -2, 3, 3),
            ("Guía de estilo editorial", 4, "EN_PROGRESO", "BAJA", 9, 16, 1, 2),
        ]
        for i,(titulo,cliente,estado,prioridad,inicio,fin,hechos,total) in enumerate(casos,1):
            proyecto = Proyecto.objects.create(
                titulo=titulo, descripcion=f"Servicio de {titulo.lower()} para el cliente. Entregables y revisión coordinados con FreeWorks.",
                cliente=clientes[cliente],estado=estado,prioridad=prioridad,
                fecha_inicio=hoy-timedelta(days=inicio),fecha_limite=hoy+timedelta(days=fin))
            for n in range(1,total+1):
                # El último hito coincide con el plazo y los anteriores siguen el orden del proyecto.
                dia = round(-inicio + (inicio + fin) * (n - 1) / (total - 1))
                fecha = hoy + timedelta(days=dia)
                Entregable.objects.create(proyecto=proyecto,titulo=f"{['Brief y alcance','Primer avance','Revisión con cliente','Ajustes finales'][n-1] if n < total else 'Entrega final'}",
                    descripcion=f"Etapa {n} de {total}: resultados y documentación del proyecto {titulo.lower()}.",
                    fecha_entrega=fecha,archivo_simulado=f"entregable-{i:02d}-{n:02d}.pdf",entregado=n<=hechos)
            Comentario.objects.create(proyecto=proyecto,autor=clientes[cliente].nombre,
                texto="Gracias por el avance. Favor compartir la próxima actualización y confirmar los plazos.")
        self.stdout.write(self.style.SUCCESS(f"Datos creados: {Proyecto.objects.count()} proyectos."))
