@echo off
setlocal enabledelayedexpansion
title SkyTalk AI - Deploy

set GCLOUD="C:\Users\altam\AppData\Local\Google\Cloud SDK\google-cloud-sdk\bin\gcloud.cmd"
set DOCKER="C:\Program Files\Docker\Docker\resources\bin\docker.exe"
set PROJECT_ID=gen-lang-client-0315036907
set SERVICE_NAME=skytalk-ai
set REGION=us-central1
set IMAGE=gcr.io/%PROJECT_ID%/%SERVICE_NAME%

echo.
echo =====================================================
echo   SkyTalk AI ^| Deploy a Firebase + Cloud Run
echo =====================================================
echo.

:: ---- Verificar GEMINI_API_KEY ----
if "%GEMINI_API_KEY%"=="" (
    echo [!] No se encontro GEMINI_API_KEY como variable de entorno.
    set /p GEMINI_API_KEY="Ingresa tu GEMINI_API_KEY: "
)
if "%GEMINI_API_KEY%"=="" (
    echo [ERROR] GEMINI_API_KEY es requerida. Abortando.
    pause & exit /b 1
)

:: ---- Paso 1: Login Google Cloud ----
echo [1/7] Autenticando en Google Cloud...
%GCLOUD% auth print-identity-token >nul 2>&1
if %errorlevel% neq 0 (
    %GCLOUD% auth login --no-launch-browser
)
%GCLOUD% config set project %PROJECT_ID%
echo     OK - Proyecto: %PROJECT_ID%

:: ---- Paso 2: Habilitar APIs necesarias ----
echo.
echo [2/7] Habilitando APIs de Google Cloud...
%GCLOUD% services enable run.googleapis.com containerregistry.googleapis.com firebase.googleapis.com --project=%PROJECT_ID%
echo     OK

:: ---- Paso 3: Configurar Docker con gcloud ----
echo.
echo [3/7] Configurando Docker para Google Container Registry...
%GCLOUD% auth configure-docker --quiet
echo     OK

:: ---- Paso 4: Build npm ----
echo.
echo [4/7] Construyendo el proyecto (npm run build)...
call npm run build
if %errorlevel% neq 0 (
    echo [ERROR] Fallo npm run build. Revisa los errores arriba.
    pause & exit /b 1
)
echo     OK

:: ---- Paso 5: Build Docker ----
echo.
echo [5/7] Construyendo imagen Docker...
%DOCKER% build -t %IMAGE% .
if %errorlevel% neq 0 (
    echo [ERROR] Fallo docker build.
    pause & exit /b 1
)
echo     OK

:: ---- Paso 6: Push imagen ----
echo.
echo [6/7] Subiendo imagen a Google Container Registry...
%DOCKER% push %IMAGE%
if %errorlevel% neq 0 (
    echo [ERROR] Fallo docker push. Verifica que Docker Desktop este corriendo.
    pause & exit /b 1
)
echo     OK

:: ---- Paso 7: Deploy Cloud Run ----
echo.
echo [7/7] Desplegando en Cloud Run...
%GCLOUD% run deploy %SERVICE_NAME% ^
    --image %IMAGE% ^
    --platform managed ^
    --region %REGION% ^
    --allow-unauthenticated ^
    --set-env-vars "GEMINI_API_KEY=%GEMINI_API_KEY%,NODE_ENV=production" ^
    --port 8080 ^
    --project %PROJECT_ID%
if %errorlevel% neq 0 (
    echo [ERROR] Fallo el deploy en Cloud Run.
    pause & exit /b 1
)
echo     OK

:: ---- Obtener URL de Cloud Run ----
echo.
echo Obteniendo URL del servicio Cloud Run...
for /f "tokens=*" %%i in ('%GCLOUD% run services describe %SERVICE_NAME% --region=%REGION% --project=%PROJECT_ID% --format="value(status.url)"') do set CLOUD_RUN_URL=%%i
echo     URL: %CLOUD_RUN_URL%

:: ---- Instalar Firebase CLI si no esta ----
where firebase >nul 2>&1
if %errorlevel% neq 0 (
    echo.
    echo Instalando Firebase CLI...
    call npm install -g firebase-tools
)

:: ---- Login Firebase ----
echo.
echo Autenticando en Firebase...
firebase login --no-localhost

:: ---- Deploy Firebase Hosting ----
echo.
echo Desplegando frontend en Firebase Hosting...
firebase deploy --only hosting --project %PROJECT_ID%
if %errorlevel% neq 0 (
    echo [ERROR] Fallo firebase deploy.
    pause & exit /b 1
)

echo.
echo =====================================================
echo   DESPLIEGUE COMPLETADO
echo   Frontend : https://%PROJECT_ID%.web.app
echo   API      : %CLOUD_RUN_URL%
echo =====================================================
echo.
pause
