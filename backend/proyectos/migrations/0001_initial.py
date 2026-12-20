# Migración inicial reproducible para el MVP FreeWorks
import django.db.models.deletion
from django.db import migrations, models

class Migration(migrations.Migration):
    initial = True
    dependencies = []
    operations = [
        migrations.CreateModel(
            name="Cliente",
            fields=[("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                    ("nombre", models.CharField(max_length=120, unique=True)),
                    ("email", models.EmailField(blank=True, max_length=254))],
            options={"ordering": ["nombre"]},
        ),
        migrations.CreateModel(
            name="Proyecto",
            fields=[("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                    ("titulo", models.CharField(max_length=180)), ("descripcion", models.TextField()),
                    ("estado", models.CharField(choices=[("PENDIENTE","Pendiente"),("EN_PROGRESO","En progreso"),("FINALIZADO","Finalizado"),("ATRASADO","Atrasado")], default="PENDIENTE", max_length=20)),
                    ("prioridad", models.CharField(choices=[("BAJA","Baja"),("MEDIA","Media"),("ALTA","Alta")],default="MEDIA",max_length=10)),
                    ("fecha_inicio", models.DateField()), ("fecha_limite", models.DateField()),
                    ("avance_manual", models.PositiveSmallIntegerField(blank=True,null=True)),
                    ("creado_en", models.DateTimeField(auto_now_add=True)), ("actualizado_en",models.DateTimeField(auto_now=True)),
                    ("cliente",models.ForeignKey(on_delete=django.db.models.deletion.PROTECT,related_name="proyectos",to="proyectos.cliente"))],
            options={"ordering": ["fecha_limite", "-prioridad", "titulo"]},
        ),
        migrations.CreateModel(
            name="Entregable",
            fields=[("id",models.BigAutoField(auto_created=True,primary_key=True,serialize=False,verbose_name="ID")),
                    ("titulo",models.CharField(max_length=150)), ("descripcion",models.TextField()),
                    ("fecha_entrega",models.DateField()), ("archivo_simulado",models.CharField(blank=True,help_text="Nombre ficticio. No se sube ningún archivo.",max_length=180)),
                    ("entregado",models.BooleanField(default=False)), ("creado_en",models.DateTimeField(auto_now_add=True)),
                    ("proyecto",models.ForeignKey(on_delete=django.db.models.deletion.CASCADE,related_name="entregables",to="proyectos.proyecto"))],
            options={"ordering": ["fecha_entrega", "id"]},
        ),
        migrations.CreateModel(
            name="Comentario",
            fields=[("id",models.BigAutoField(auto_created=True,primary_key=True,serialize=False,verbose_name="ID")),
                    ("autor",models.CharField(max_length=120)),("texto",models.TextField()),("fecha",models.DateTimeField(auto_now_add=True)),
                    ("proyecto",models.ForeignKey(on_delete=django.db.models.deletion.CASCADE,related_name="comentarios",to="proyectos.proyecto"))],
            options={"ordering": ["-fecha"]},
        ),
    ]
