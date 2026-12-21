# Huella — Actividad 9 | Desarrollo del Frontend e Integración Full Stack
**Estudiante:** María Deysi Celi Gaona · Desarrollo de Sistemas Informáticos · UTM  
Continuación de [Actividad 8](https://github.com/MariaCeli382/Actividad8/tree/develop). API Express + PostgreSQL y SPA React + Vite. El despliegue público se realizará en la siguiente fase.

## Arquitectura
Navegador (React) → peticiones HTTPS/JSON con Bearer → API Express → controladores/modelos → PostgreSQL.
La aplicación incluye navegación, dashboard de totales, registro, listado, edición y eliminación de rescates; inicio y cierre de sesión. React renderiza las entradas como texto y el backend conserva validación y consultas parametrizadas.

## Ejecutar en Windows
Requiere Node.js 22+.
Desde la carpeta raíz, en una terminal:
```powershell
cd backend
npm.cmd ci
npm.cmd run setup
npm.cmd start
```
Setup genera .env con credenciales locales. No publique ese archivo ni muestre contraseñas. Mantenga la terminal abierta. GET http://127.0.0.1:3000/health confirma conexión.
En otra terminal desde la raíz:
```powershell
cd frontend
npm.cmd ci
npm.cmd run dev
```
Abra la URL local que indique Vite (normalmente http://127.0.0.1:5173), inicie sesión con las credenciales del .env local y pruebe CRUD.

## Pruebas
En backend: `npm.cmd test`. En frontend: `npm.cmd run build`. 
El directorio docs/ conserva las evidencias de la Actividad 8, no del despliegue de la Actividad 9.

## Configuración de despliegue (pendiente)
Backend: configurar HOST=0.0.0.0, DATABASE_URL a PostgreSQL remoto, ADMIN_USER y ADMIN_PASSWORD secretos, CORS_ORIGINS con origen HTTPS de frontend. No incluir el puerto fijo en hosting que lo proporcione. Frontend: VITE_API_URL a URL HTTPS del backend, build `npm ci && npm run build`, publicar dist/. No usar localhost ni almacenar secretos en VITE_*.
