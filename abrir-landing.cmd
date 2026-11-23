@echo off
REM Abre la landing en el navegador (doble clic). Dejá esta ventana abierta mientras la mirás.
cd /d "%~dp0"
if not exist node_modules (
  echo Instalando dependencias por unica vez...
  call npm install
)
echo Abriendo la landing en el navegador... (para cerrarla, cerra esta ventana)
call npm run dev -- --open
pause
