@echo off
setlocal
cd /d "%~dp0frontend"
echo ============================================
echo FREEWORKS - FRONTEND ANGULAR
 echo ============================================
if not exist node_modules (call npm.cmd install)
if errorlevel 1 (echo Error instalando Angular.&pause&exit /b 1)
echo LISTO: http://127.0.0.1:4200/
call npm.cmd start
pause
