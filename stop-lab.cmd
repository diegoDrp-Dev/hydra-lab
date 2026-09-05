@echo off
cd /d "%~dp0"
docker compose down --remove-orphans
echo HYDRA-LAB encerrado. O HYDRA principal continua ativo.
pause
