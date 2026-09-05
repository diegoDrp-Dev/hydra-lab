@echo off
setlocal EnableExtensions
cd /d "%~dp0"
title HYDRA Enterprise Lab
echo ============================================================
echo   HYDRA-LAB - Enterprise detection validation
echo ============================================================
where docker >nul 2>&1 || (echo [ERRO] Docker nao encontrado. & pause & exit /b 1)
docker info >nul 2>&1 || (echo [ERRO] Inicie o Docker Desktop primeiro. & pause & exit /b 1)
curl.exe --fail --silent --max-time 5 http://localhost:3000/ready >nul 2>&1 || (echo [ERRO] Inicie o HYDRA antes do laboratorio. & pause & exit /b 1)
if not exist ".env" (
  copy /y ".env.example" ".env" >nul
  echo [ACAO] Configure HYDRA_EMAIL e HYDRA_PASSWORD no arquivo aberto.
  start "" notepad.exe "%cd%\.env"
  pause
  exit /b 1
)
echo [1/3] Iniciando alvos isolados...
docker compose up -d --build || (echo [ERRO] Falha ao iniciar alvos. & pause & exit /b 1)
echo [2/3] Aguardando os servicos...
timeout /t 5 /nobreak >nul
curl.exe --fail --silent --max-time 3 http://localhost:4000/api/public-data >nul 2>&1 || (echo [ERRO] insecure-api indisponivel. & pause & exit /b 1)
curl.exe --fail --silent --max-time 3 http://localhost:4001/ >nul 2>&1 || (echo [ERRO] vulnerable-web indisponivel. & pause & exit /b 1)
curl.exe --fail --silent --max-time 3 http://localhost:4002/status >nul 2>&1 || (echo [ERRO] fake-login indisponivel. & pause & exit /b 1)
curl.exe --fail --silent --max-time 3 http://localhost:4003/status >nul 2>&1 || (echo [ERRO] mixed-headers indisponivel. & pause & exit /b 1)
if not exist "node_modules" call npm install
if errorlevel 1 (echo [ERRO] Falha ao instalar dependencias. & pause & exit /b 1)
echo [3/3] Executando validacao Enterprise...
call npm run enterprise
set "enterprise_exit=%ERRORLEVEL%"
if not "%enterprise_exit%"=="0" (
  echo [ERRO] Validacao interrompida. Confira as credenciais no arquivo .env.
  start "" notepad.exe "%cd%\.env"
  pause
  exit /b %enterprise_exit%
)
start "" http://localhost:5173
echo [OK] Laboratorio concluido.
pause
