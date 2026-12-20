@echo off
setlocal
cd /d "%~dp0backend"
echo ============================================
echo FREEWORKS - BACKEND DJANGO
 echo ============================================
if not exist .venv\Scripts\python.exe (
  py -m venv .venv
  if errorlevel 1 (echo No se pudo crear el entorno Python.&pause&exit /b 1)
)
.venv\Scripts\python.exe -m pip install -r requirements.txt
if errorlevel 1 (echo Error instalando paquetes.&pause&exit /b 1)
.venv\Scripts\python.exe manage.py migrate
if errorlevel 1 (echo Error en migraciones.&pause&exit /b 1)
.venv\Scripts\python.exe manage.py seed_demo
if errorlevel 1 (echo Error cargando datos.&pause&exit /b 1)
echo.
echo LISTO: API en http://127.0.0.1:8000/api/proyectos/
.venv\Scripts\python.exe manage.py runserver 127.0.0.1:8000
pause
