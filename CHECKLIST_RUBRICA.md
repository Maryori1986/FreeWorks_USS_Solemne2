# Checklist de correspondencia — Rúbrica Solemne II USS (180 puntos)

> Revisión de cobertura por código fuente. **No constituye una nota obtenida**. La ejecución local y los tests automáticos deben verificarse antes de entregar.

| Dimensión | Máximo | Evidencia en código |
|---|---:|---|
| Listado y atributos | 15 | `ProjectCardComponent` + panel de detalle; título, cliente, fechas, estado, prioridad y descripción |
| Formularios añadir/editar | 12 | `ProjectFormComponent`, formularios validados; backend `ProyectoSerializer` |
| Gestión de estados | 12 | Selector de estado; `PATCH /api/proyectos/{id}/avance/` |
| Filtros y búsqueda | 10 | Cliente, estado, prioridad, fecha y búsqueda en proyectos/entregables |
| Reportes y estadísticas | 12 | KPIs, barras de estados, porcentaje promedio circular, API `resumen` |
| Alertas y notificaciones | 9 | `tiene_alerta`, `estado_visual`, banner y campana de alertas |
| Responsive | 8 | Breakpoints CSS `1150px`, `800px`, `480px` |
| Diseño profesional | 8 | Hoja de estilos propia, componentes y tipografía homogénea |
| Feedback validaciones | 4 | Validaciones HTML, `NgForm`, mensajes junto a los campos, errores del backend |
| Componentes reutilizables | 8 | `ProjectCard`, `ProjectDetail`, `ProjectForm`, `DeliveryForm`, `CommentForm` |
| Arquitectura modular | 7 | `AppModule`, `ProjectsModule`, `core`, `features` |
| Definición de modelos | 10 | `Cliente`, `Proyecto`, `Entregable`, `Comentario` con datos y restricciones |
| Relaciones de modelos | 10 | `ForeignKey` con `related_name`, `CASCADE` y `PROTECT` |
| Cálculos y métodos | 10 | `porcentaje_calculado`, `porcentaje_avance`, `estado_visual`, `tiene_alerta` |
| Validaciones backend | 10 | Validación de fechas, contenido y porcentaje, serializer y tests |
| Lógica de estados | 10 | En progreso, pendiente, finalizado y atraso automático, transición por PATCH |
| Git con 10+ commits y feature/* | 10 | Historial Git integrado; ramas backend, frontend, Docker y QA |
| README | 5 | Instalación local, Docker, arquitectura, endpoints, seguridad y Git |
| Dockerfile frontend | 10 | Docker multietapa Angular → Nginx; backend gunicorn + Compose |
| **Total** | **180** | **Pendiente: probar instalación real, Docker y subir a GitHub** |

## Pruebas manuales recomendadas

1. Abrir `http://localhost:8080` usando Docker Compose (o 4200 con Django local).
2. Crear proyecto con datos correctos y comprobar persistencia tras actualizar la página.
3. Intentar crear proyecto con fecha final anterior a inicio; debe impedirlo.
4. Añadir entregable con fecha y nombre de archivo simulado; marcarlo como entregado; comprobar porcentaje.
5. Ajustar manualmente el avance, volver a cálculo automático y cambiar estado.
6. Registrar un comentario de cliente.
7. Filtrar por cliente, prioridad, estado y fecha; buscar un entregable.
8. Comprobar alertas y que enlacen al proyecto correcto.
9. Revisar GitHub: 10+ commits, ramas `feature/*`, CI, README y Dockerfiles.
