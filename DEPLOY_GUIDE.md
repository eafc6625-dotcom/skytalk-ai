# Guía de Despliegue — SkyTalk AI

## Requisitos previos

Instala estas herramientas antes de continuar:

1. **Firebase CLI**
   ```cmd
   npm install -g firebase-tools
   ```

2. **gcloud CLI** — ya instalado, pero necesitas habilitar scripts en PowerShell:
   Abre PowerShell como Administrador y ejecuta:
   ```powershell
   Set-ExecutionPolicy RemoteSigned -Scope CurrentUser
   ```

3. **Docker Desktop**
   Descarga desde: https://www.docker.com/products/docker-desktop/

---

## Pasos de despliegue

### 1. Autenticarse en Firebase
```cmd
firebase login
```

### 2. Autenticarse en Google Cloud
```cmd
gcloud auth login
gcloud auth configure-docker
```

### 3. Configurar tu GEMINI_API_KEY
Crea un archivo `.env` en la raíz del proyecto:
```
GEMINI_API_KEY=tu_clave_aqui
```
Obtén tu clave en: https://aistudio.google.com/app/apikey

### 4. Ejecutar el script de despliegue
```cmd
deploy.bat
```

---

## Arquitectura desplegada

```
Usuario
  │
  ▼
Firebase Hosting (frontend React)
  │
  ├── /api/** ──► Cloud Run (servidor Express + Gemini AI)
  │
  └── /** ──► index.html (SPA routing)
```

## URLs finales

- **Frontend:** https://gen-lang-client-0315036907.web.app
- **API:** https://skytalk-ai-[hash]-uc.a.run.app/api/...

---

## Solución de problemas

**Error: "docker push" falla**
```cmd
gcloud auth configure-docker
```

**Error: "firebase deploy" falla con permisos**
```cmd
firebase login --reauth
```

**Error: Cloud Run no encuentra GEMINI_API_KEY**
Puedes configurarla directamente en la consola de Cloud Run:
https://console.cloud.google.com/run
