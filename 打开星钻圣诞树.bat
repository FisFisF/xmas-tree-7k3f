@echo off
cd /d "%~dp0"

set "PY_CMD="
where python >nul 2>nul && set "PY_CMD=python"
if not defined PY_CMD (
  where py >nul 2>nul && set "PY_CMD=py"
)
if not defined PY_CMD (
  echo.
  echo [!] Python 3 was not found in PATH.
  echo     Install Python 3 from https://www.python.org/downloads/
  echo     and tick "Add python.exe to PATH" during setup.
  echo.
  pause
  exit /b 1
)

%PY_CMD% -c "import json,os; os.makedirs('photos',exist_ok=True); exts=('.jpg','.jpeg','.png','.webp','.gif'); files=sorted(f for f in os.listdir('photos') if not f.startswith('.') and f.lower().endswith(exts)); open('photos/manifest.json','w',encoding='utf-8').write(json.dumps(files,ensure_ascii=False,indent=2)); print('[photos] scanned:',len(files))"

set "PORT=8932"
:checkport
netstat -ano | findstr /i "LISTENING" | findstr /c:":%PORT%" >nul
if not errorlevel 1 (
  set /a PORT=%PORT%+1
  goto checkport
)

echo.
echo   Diamond Starlight Tree  is starting ...
echo   URL: http://127.0.0.1:%PORT%/
echo   Keep this window open while playing. Close it to stop the server.
echo.
start "" "http://127.0.0.1:%PORT%/"
%PY_CMD% -m http.server %PORT% --bind 127.0.0.1

echo.
echo [!] The server stopped. Read the message above if there was an error.
pause
