@echo off
echo ============================================
echo  EverySkin - Starting Backend Server
echo ============================================
cd /d "%~dp0server"
if not exist node_modules (
  echo Installing backend dependencies...
  npm install
)
echo.
echo Backend server starting on http://localhost:3001
echo API Key loaded: Check the console below
echo.
node index.js
