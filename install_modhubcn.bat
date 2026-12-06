@echo off
set GAME=D:\\Steam\\steamapps\\common\\Deep Rock Galactic
set SRC=%~dp0mod\ModHubCN
set DST=%GAME%\FSD\Binaries\Win64\ue4ss\mods\ModHubCN
if not exist "%DST%\js" mkdir "%DST%\js"
copy /Y "%SRC%\js\main.js" "%DST%\js\main.js"
echo ModHubCN installed to %DST%
pause
