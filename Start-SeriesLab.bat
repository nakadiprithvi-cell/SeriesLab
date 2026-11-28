@echo off
title SeriesLab - Mathematical Engine
cd /d "%~dp0"

echo =====================================
echo          SERIESLAB
echo    Taylor and Maclaurin Series
echo =====================================
echo.
echo Starting mathematical engine...
echo.

start "" "http://127.0.0.1:5000/"

".venv\Scripts\python.exe" app.py

pause