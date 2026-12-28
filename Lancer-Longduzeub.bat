@echo off
title Longduzeub
cd /d "%~dp0"
set "PY="
py -3 --version >nul 2>&1 && set "PY=py -3"
if not defined PY python --version >nul 2>&1 && set "PY=python"
if not defined PY goto sanspython
echo Longduzeub tourne sur http://localhost:8000
echo Laisse cette fenetre ouverte pendant que tu joues. Ferme-la pour arreter.
start "" cmd /c "timeout /t 2 /nobreak >nul & start http://localhost:8000"
%PY% -m http.server 8000 --bind 127.0.0.1
pause
exit /b
:sanspython
echo Python n'est pas installe. Installe-le depuis le Microsoft Store, puis relance ce fichier.
pause
