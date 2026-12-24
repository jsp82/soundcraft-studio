@echo off
chcp 65001 >nul
title SOUNDCRAFT Studio
cd /d "%~dp0"

set "TARGET_URL=http://localhost:5173"
set "CHROME_EXE="
if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" set "CHROME_EXE=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if not defined CHROME_EXE if exist "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" set "CHROME_EXE=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
if not defined CHROME_EXE if exist "%LocalAppData%\Google\Chrome\Application\chrome.exe" set "CHROME_EXE=%LocalAppData%\Google\Chrome\Application\chrome.exe"

echo ==================================================
echo   SOUNDCRAFT — AI 음악 프롬프트 ^& 가사 스튜디오
echo ==================================================
echo.

:: 이미 5173 포트에서 실행 중인지 확인
powershell -NoProfile -Command "try { $null = Invoke-WebRequest -UseBasicParsing -Uri '%TARGET_URL%' -TimeoutSec 1; exit 0 } catch { exit 1 }"
if %errorlevel%==0 (
  echo [안내] SOUNDCRAFT 서버가 이미 실행 중입니다.
  echo        Chrome에서 %TARGET_URL% 을 엽니다...
  if defined CHROME_EXE (
    start "" "%CHROME_EXE%" "%TARGET_URL%"
  ) else (
    start "" "%TARGET_URL%"
  )
  timeout /t 2 >nul
  exit /b 0
)

:: Node.js 설치 여부 확인
where npm.cmd >nul 2>&1
if errorlevel 1 (
  echo [오류] Node.js (npm.cmd)를 찾을 수 없습니다.
  echo        Node.js를 설치한 뒤 다시 실행해 주세요.
  pause
  exit /b 1
)

:: 의존성이 없으면 자동 설치
if not exist "node_modules" (
  echo [최초 실행] 필요한 패키지를 설치하고 있습니다...
  call npm.cmd install --no-audit --no-fund
  if errorlevel 1 (
    echo [오류] 패키지 설치에 실패했습니다.
    pause
    exit /b 1
  )
)

echo [실행] 로컬 서버를 시작하고 Chrome으로 자동으로 엽니다...
echo        주소: %TARGET_URL%
echo        (사용을 마치면 이 창을 닫아 주세요)
echo.

:: 서버가 준비되면 Chrome으로 자동 오픈 (비동기 대기)
if defined CHROME_EXE (
  start "" /b powershell -NoProfile -WindowStyle Hidden -Command "for ($i = 0; $i -lt 30; $i++) { try { $null = Invoke-WebRequest -UseBasicParsing -Uri '%TARGET_URL%' -TimeoutSec 1; Start-Process '%CHROME_EXE%' '%TARGET_URL%'; break } catch { Start-Sleep -Milliseconds 500 } }"
) else (
  start "" /b powershell -NoProfile -WindowStyle Hidden -Command "for ($i = 0; $i -lt 30; $i++) { try { $null = Invoke-WebRequest -UseBasicParsing -Uri '%TARGET_URL%' -TimeoutSec 1; Start-Process '%TARGET_URL%'; break } catch { Start-Sleep -Milliseconds 500 } }"
)

call npm.cmd run dev -- --port 5173
if errorlevel 1 (
  echo.
  echo [오류] 서버 실행 중 문제가 발생했습니다.
  pause
)
