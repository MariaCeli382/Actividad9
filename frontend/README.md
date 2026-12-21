# Huella — SPA React (Actividad 9)
Frontend responsive con navegación, panel general, registro y listado de rescates, inicio de sesión, validación y API REST asíncrona. Los textos del usuario se renderizan como texto mediante JSX (sin HTML inseguro). El token permanece en memoria, por lo que al recargar hay que iniciar sesión otra vez.
En desarrollo: ejecutar `npm ci` y `npm run dev` en frontend; la API debe estar en 127.0.0.1:3000. Vite redirige /api a Express. Para producción, configurar VITE_API_URL con URL HTTPS pública y compilar con `npm run build`. En backend configurar CORS_ORIGINS con el origen HTTPS del frontend.
El panel original de la Actividad 8 se conserva en legacy/.
