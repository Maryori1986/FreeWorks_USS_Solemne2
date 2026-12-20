# FreeWorks — Panel de gestión de proyectos freelance

**Solemne II · Aplicaciones y Tecnologías de la Web · Universidad San Sebastián**

MVP web para freelancers: permite gestionar clientes, proyectos, entregables y comentarios, con un tablero de indicadores, filtros y alertas por vencimiento. Implementación full-stack con **Angular 22** (frontend), **Django 5.2 + Django REST Framework** (backend), **SQLite** (datos del MVP) y **Docker Compose** (ejecución integrada).

> **Importante:** los clientes, archivos y proyectos iniciales son ficticios. La función de archivo simulado **solo guarda el nombre del archivo**, no su contenido. El MVP está preparado para demostración académica en local: no incluye autenticación y **no debe publicarse en Internet sin incorporar permisos y protección de datos**.

## Ejecución rápida con Docker (recomendada)

Requisitos: Docker Desktop abierto y Docker Compose.

```powershell
docker compose up --build
```

Abrir **http://localhost:8080**. Angular se sirve mediante Nginx en el puerto 8080. Todas las solicitudes `/api/` llegan a Django a través del proxy Nginx interno. Django migra SQLite y genera datos de demostración la primera vez, si la base está vacía. Las tablas quedan persistentes en el volumen `freeworks_data`.

```powershell
docker compose down                # detener (sin borrar datos)
docker compose down --volumes      # ADVERTENCIA: elimina la base de datos del MVP
```

## Ejecución local sin Docker (Windows, VS Code)

Requisitos: Python 3.12+ (3.14 también es válido para el entorno local), Node.js 24.15+ y npm, conexión a Internet para instalar dependencias. Abrir **dos terminales**, una por aplicación.

**Terminal 1, backend:**

```powershell
cd backend
py -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements.txt
.venv\Scripts\python.exe manage.py migrate
.venv\Scripts\python.exe manage.py seed_demo
.venv\Scripts\python.exe manage.py runserver 127.0.0.1:8000
```

**Terminal 2, frontend:**

```powershell
cd frontend
npm.cmd ci
npm.cmd start
```

Abrir **http://127.0.0.1:4200**. El proxy de Angular redirige `/api` al backend Django en el puerto 8000. En Windows también puedes utilizar `INICIAR_BACKEND.bat` y `INICIAR_FRONTEND.bat` desde la raíz (cada uno en su propia ventana).

Si el puerto 8080 está ocupado, define `$env:FREEWORKS_PORT="8081"` en PowerShell antes de ejecutar Docker Compose y abre http://127.0.0.1:8081.

## Recorrido del panel

1. En **Resumen**, selecciona un estado en la leyenda del gráfico para ver los proyectos correspondientes. El porcentaje principal es el promedio de avances de los proyectos. El contador de entregables suma las entregas individuales.
2. En **Proyectos**, combina la búsqueda con filtros por cliente, prioridad, estado, alertas y fecha límite. La lista se puede ordenar por nombre, fecha o avance.
3. Abre un proyecto para registrar entregas y comentarios. Al finalizarlo, su avance visible pasa al 100 %. Al reabrirlo se restablece el cálculo automático. Un plazo vencido prevalece sobre el estado manual mientras el proyecto siga abierto.
4. En **Entregables**, activa **Solo vencidos** para revisar las entregas que siguen pendientes. La campana agrupa las alertas por proyecto.

## Funcionalidades del MVP

- Tablero visual con total de proyectos, en progreso, finalizados, pendientes, atrasados, avance promedio y alertas.
- Crear, editar, eliminar, consultar y cambiar manualmente el **estado** de proyectos.
- Filtrar por **cliente, estado, prioridad y fecha límite**; buscar por proyecto, descripción o entregable.
- Registrar entregables con título, descripción, fecha, estado de entrega y **nombre de archivo simulado**; marcar como entregado/no entregado.
- **Avance automático** = entregables completados / entregables totales × 100; ajuste manual (0 a 100 %) opcional.
- Visualización del estado **Atrasado** en proyectos con fecha límite vencida y no finalizados, además de alertas por entregables vencidos.
- Registrar y leer comentarios del cliente, vinculados al proyecto.
- Formularios con validaciones de requeridos, longitud mínima, coherencia de fechas y avance.
- Diseño responsivo con componentes reutilizables en Angular y estilos propios.

## Arquitectura

```text
FreeWorks_USS/
├── frontend/
│   ├── Dockerfile, nginx.conf, proxy.conf.json, package.json
│   └── src/app/
│       ├── core/models.ts, core/services/project.service.ts
│       ├── features/projects/{projects.module, project-card, project-detail,
│       │                     project-form, delivery-form, comment-form}
│       └── app.component.* y app.module.ts
├── backend/
│   ├── Dockerfile, entrypoint.sh, requirements.txt, manage.py
│   ├── config/{settings,urls,wsgi,asgi}.py
│   └── proyectos/{models,serializers,views,urls,admin,tests}.py
├── docker-compose.yml
├── .gitignore, .env.example
└── README.md
```

**Modelo de datos:** `Cliente` 1:N `Proyecto`; `Proyecto` 1:N `Entregable` y 1:N `Comentario`, implementados con `ForeignKey`, validaciones y borrado en cascada para entregables/comentarios. `Cliente` está protegido ante borrado si tiene proyectos (`PROTECT`).

**Endpoints:** `GET /api/resumen/`; `GET /api/clientes/`; CRUD `/api/proyectos/`, `/api/entregables/`, `/api/comentarios/`; `PATCH /api/proyectos/{id}/avance/`. Los proyectos soportan `?cliente=1&estado=EN_PROGRESO&prioridad=ALTA&buscar=...`. En la aplicación Angular el filtrado visual se realiza localmente tras la carga, para ofrecer respuesta inmediata; la API también admite filtros desde el servidor.

## Calidad, pruebas y seguridad

```powershell
cd backend
.venv\Scripts\python.exe manage.py test proyectos
.venv\Scripts\python.exe manage.py check
cd ..\frontend
npm.cmd run build
```

El backend incluye pruebas de cálculo de progreso, avance manual, estados por fechas, filtros, validación de fechas y relaciones entre modelos. Los serializadores revisan los datos recibidos, las cabeceras CORS locales son restrictivas y las respuestas de error son controladas. **Antes de uso en producción:** añadir autenticación, permisos de DRF, CSRF acorde al método de sesión y controles de privacidad; sustituir SQLite por PostgreSQL si hay concurrencia significativa; usar secretos seguros y HTTPS.

## Git, ramas y entrega

La base del proyecto incorpora un historial de commits de trabajo en ramas `feature/backend-api`, `feature/frontend-dashboard` y `feature/docker-docs`, integradas mediante merge a `main`. Para comprobarlo tras descomprimir **incluyendo la carpeta oculta `.git`**:

```powershell
git log --oneline --all --graph --decorate
git branch -a
git status
```

Para entregar, crear un repositorio GitHub vacío llamado `FreeWorks_USS_Solemne2`, añadir `origin` y publicar `main` y las ramas `feature/*` (ver **GUIA_PUBLICACION_GITHUB.md**). La entrega oficial es **solo el enlace al repositorio**. Los commits son una base de desarrollo creada para este MVP; revisar, probar y continuar con contribuciones propias antes de la entrega.

---
*Proyecto académico FreeWorks — versión de demostración. No utilizar datos reales de clientes.*
