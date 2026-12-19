@echo off
cd /d "C:\bmvc-etl"
start "" "http://127.0.0.1:8080/index.html"
python -m http.server 8080