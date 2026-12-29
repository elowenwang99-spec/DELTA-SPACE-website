@echo off
cd /d "%~dp0"
set NEXT_TELEMETRY_DISABLED=1
node node_modules/next/dist/bin/next dev --webpack -H 127.0.0.1 -p 3276
