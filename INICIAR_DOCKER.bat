@echo off
setlocal
cd /d "%~dp0"
echo FREEWORKS - INTEGRACION CON DOCKER
 echo Abre: http://localhost:8080 cuando termine la compilacion
 docker compose up --build
pause
