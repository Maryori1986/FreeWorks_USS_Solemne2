"""Pruebas para negocio, integridad, permisos de datos y API."""
from datetime import timedelta
from django.test import TestCase
from django.urls import reverse
from django.utils import timezone
from rest_framework.test import APIClient
from .models import Cliente, Comentario, Entregable, Proyecto

class ProyectoTests(TestCase):
    def setUp(self):
        self.cliente = Cliente.objects.create(nombre="Cliente de prueba")
        hoy = timezone.localdate()
        self.proyecto = Proyecto.objects.create(cliente=self.cliente, titulo="Sitio corporativo", descripcion="Desarrollo de sitio corporativo y contenidos.",
            estado="EN_PROGRESO", prioridad="ALTA", fecha_inicio=hoy-timedelta(days=10), fecha_limite=hoy+timedelta(days=10))
        self.api = APIClient()

    def test_porcentaje_se_calcula_desde_entregables(self):
        hoy = timezone.localdate()
        Entregable.objects.create(proyecto=self.proyecto,titulo="Diseño",descripcion="Diseño de la vista",fecha_entrega=hoy,entregado=True)
        Entregable.objects.create(proyecto=self.proyecto,titulo="Código",descripcion="Compilación",fecha_entrega=hoy,entregado=False)
        self.assertEqual(self.proyecto.porcentaje_avance,50)

    def test_avance_manual_reemplaza_calculo(self):
        self.proyecto.avance_manual = 75
        self.assertEqual(self.proyecto.porcentaje_avance,75)

    def test_atraso_auto_según_fecha(self):
        self.proyecto.fecha_limite = timezone.localdate()-timedelta(days=1)
        self.assertEqual(self.proyecto.estado_visual,"ATRASADO")
        self.assertTrue(self.proyecto.tiene_alerta)

    def test_filtro_usa_estado_visible_y_respeta_cierres(self):
        self.proyecto.fecha_limite = timezone.localdate() - timedelta(days=1)
        self.proyecto.save()
        def ids(estado):
            return [p["id"] for p in self.api.get("/api/proyectos/", {"estado": estado}).json()]
        self.assertEqual(ids("ATRASADO"), [self.proyecto.pk])
        self.assertEqual(ids("EN_PROGRESO"), [])
        self.proyecto.estado = "FINALIZADO"
        self.proyecto.save()
        self.assertEqual(ids("ATRASADO"), [])
        self.assertEqual(ids("FINALIZADO"), [self.proyecto.pk])

    def test_reapertura_restaura_avance_real(self):
        url = f"/api/proyectos/{self.proyecto.pk}/avance/"
        for hecho in [True, False]:
            Entregable.objects.create(proyecto=self.proyecto, titulo="Hito", descripcion="Diseño",
                                      fecha_entrega=timezone.localdate(), entregado=hecho)
        cierre = self.api.patch(url, {"estado": "FINALIZADO", "avance_manual": 100}, format="json")
        self.assertEqual(cierre.json()["porcentaje_avance"], 100)
        abierto = self.api.patch(url, {"estado": "EN_PROGRESO"}, format="json").json()
        self.assertIsNone(abierto["avance_manual"])
        self.assertEqual(abierto["porcentaje_avance"], 50)

    def test_descripcion_minima_entregable(self):
        datos = {"proyecto": self.proyecto.pk, "titulo": "Brief", "descripcion": " x ",
                 "fecha_entrega": str(timezone.localdate())}
        self.assertEqual(self.api.post("/api/entregables/", datos, format="json").status_code, 400)

    def test_api_listado_y_filtro(self):
        response = self.api.get("/api/proyectos/", {"buscar":"corporativo", "prioridad":"ALTA"})
        self.assertEqual(response.status_code,200)
        self.assertEqual(len(response.json()),1)

    def test_valida_fechas_incorrectas(self):
        hoy = timezone.localdate()
        response = self.api.patch(f"/api/proyectos/{self.proyecto.pk}/",{"fecha_inicio":str(hoy),"fecha_limite":str(hoy-timedelta(days=1))},format="json")
        self.assertEqual(response.status_code,400)

    def test_relacion_comentarios_y_entregables(self):
        Comentario.objects.create(proyecto=self.proyecto, autor="Cliente", texto="Corrección solicitada")
        respuesta = self.api.get(f"/api/proyectos/{self.proyecto.pk}/")
        self.assertEqual(len(respuesta.json()["comentarios"]),1)

    def test_rechaza_avance_fuera_de_rango(self):
        response = self.api.patch(f"/api/proyectos/{self.proyecto.pk}/avance/", {"avance_manual": 101}, format="json")
        self.assertEqual(response.status_code, 400)

    def test_alerta_por_entregable_vencido(self):
        Entregable.objects.create(proyecto=self.proyecto, titulo="Revisión pendiente", descripcion="Entrega retrasada",
                                  fecha_entrega=timezone.localdate() - timedelta(days=2), entregado=False)
        self.assertTrue(self.proyecto.tiene_alerta)
