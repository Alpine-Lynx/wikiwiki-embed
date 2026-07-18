@echo off
cd /d "%~dp0"
if not exist node_modules call npm install
if not exist .env (
  set /p BOT_TOKEN=Discord Bot Token: 
  >.env echo BOT_TOKEN=%BOT_TOKEN%
)
for /f "usebackq tokens=1,* delims==" %%A in (".env") do set "%%A=%%B"
call npm run build
call npm start
pause
