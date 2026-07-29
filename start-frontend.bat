@echo off
echo ============================================
echo  EverySkin - Starting Frontend (React)
echo ============================================
cd /d "%~dp0"
if not exist node_modules (
  echo Installing frontend dependencies...
  npm install
)
echo.
echo Frontend starting on http://localhost:5173
echo.
npm run dev
