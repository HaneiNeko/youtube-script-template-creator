@echo off
setlocal enabledelayedexpansion

REM -------------------------------------------------
REM Install-Plugin.bat
REM Installe le plugin Obsidian "youtube-script-template"
REM dans le dossier .obsidian du vault par défaut sous Windows :
REM   C:\Users\<USERNAME>\Documents\Obsidian Vault\ .obsidian\
REM -------------------------------------------------

set "PLUGIN_NAME=youtube-script-template"
set "SCRIPT_DIR=%~dp0"
set "USER_OBSIDIAN_VAULT=%USERPROFILE%\Documents\Obsidian Vault"

echo ========================================
echo  Installation du plugin Obsidian
echo  %PLUGIN_NAME%
echo ========================================
echo.

REM Verifier que les fichiers sources sont a cote du script
if not exist "%SCRIPT_DIR%main.js" (
    echo ERREUR : main.js introuvable a cote de ce script.
    echo Lancez d'abord : npm run build
    pause
    exit /b 1
)

if not exist "%SCRIPT_DIR%manifest.json" (
    echo ERREUR : manifest.json introuvable a cote de ce script.
    pause
    exit /b 1
)

REM Vérifier que le dossier .obsidian du vault existe
if not exist "%USER_OBSIDIAN_VAULT%" (
    echo ERREUR : dossier introuvable : %USER_OBSIDIAN_VAULT%
    echo Le vault Obsidian n'a pas ete trouve dans Documents.
    echo S'il se trouve ailleurs, modifiez le chemin USER_OBSIDIAN_VAULT dans le script.
    pause
    exit /b 1
)

REM Creer le dossier .obsidian\plugins si besoin
set "TARGET=%USER_OBSIDIAN_VAULT%\.obsidian\plugins\%PLUGIN_NAME%"
if not exist "!TARGET!" (
    md "!TARGET!"
)

echo - Vault : %USER_OBSIDIAN_VAULT%
echo Copie des fichiers...
copy /Y "%SCRIPT_DIR%manifest.json" "!TARGET!\manifest.json" >nul
copy /Y "%SCRIPT_DIR%main.js" "!TARGET!\main.js" >nul
if exist "%SCRIPT_DIR%styles.css" copy /Y "%SCRIPT_DIR%styles.css" "!TARGET!\styles.css" >nul
echo   Plugin copie dans : !TARGET!
echo.

echo ========================================
echo  Installation terminee.
echo.
echo  Si Obsidian est ouvert : fermez-le completement,
echo  puis rouvrez-le pour charger le plugin,
echo  puis activez-le dans :
echo  Parametres - Plugins communautaires
echo  - "Script Video Template Creator"
echo ========================================

pause
endlocal
