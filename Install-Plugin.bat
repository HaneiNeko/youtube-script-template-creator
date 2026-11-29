@echo off
setlocal enabledelayedexpansion

REM -------------------------------------------------
REM Install-Plugin.bat
REM Installe le plugin Obsidian "youtube-script-template"
REM a la racine du dossier des plugins Obsidian.
REM -------------------------------------------------

REM Dossier contenant ce script (racine du projet)
set "SCRIPT_DIR=%~dp0"

set "PLUGIN_NAME=youtube-script-template"
set "TARGET_DIR=%APPDATA%\Obsidian\plugins\%PLUGIN_NAME%"

echo ========================================
echo  Installation du plugin Obsidian
echo  %PLUGIN_NAME%
echo ========================================
echo.

REM Verifier que les fichiers essentiels sont presents a cote du script
if not exist "%SCRIPT_DIR%main.js" (
    echo ERREUR : main.js introuvable a cote de ce script.
    echo Construisez le plugin avant (npm run build).
    pause
    exit /b 1
)

if not exist "%SCRIPT_DIR%manifest.json" (
    echo ERREUR : manifest.json introuvable a cote de ce script.
    pause
    exit /b 1
)

REM Creer le dossier cible si necessaire
if not exist "%TARGET_DIR%" (
    echo Creation du dossier : %TARGET_DIR%
    md "%TARGET_DIR%"
    if errorlevel 1 (
        echo ERREUR : impossible de creer le dossier cible.
        pause
        exit /b 1
    )
)

REM Copier les fichiers du plugin
echo Copie des fichiers...
copy /Y "%SCRIPT_DIR%manifest.json" "%TARGET_DIR%\manifest.json" >nul
copy /Y "%SCRIPT_DIR%main.js" "%TARGET_DIR%\main.js" >nul

if exist "%SCRIPT_DIR%styles.css" (
    copy /Y "%SCRIPT_DIR%styles.css" "%TARGET_DIR%\styles.css" >nul
)

echo.
echo ========================================
echo  Installation terminee avec succes !
echo  Le plugin est installe dans :
echo  %TARGET_DIR%
echo.
echo  Allez dans Obsidian > Parametres > Plugins
echo  pour activer "%PLUGIN_NAME%".
echo ========================================

pause
endlocal
