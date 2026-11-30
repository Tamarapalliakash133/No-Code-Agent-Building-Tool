@echo off
echo ============================================================
echo   AgentFlow - Visual Multi-Agent Studio
echo ============================================================
echo.

echo [1/2] Building React frontend...
cd frontend
call npm run build
cd ..

echo.
echo [2/2] Starting backend server...
echo.
echo  Open your browser at: http://127.0.0.1:8000
echo  API docs:             http://127.0.0.1:8000/docs
echo.
cd backend
python main.py
