# Huella — Actividad 8 | Backend y base de datos

**Estudiante:** María Deysi Celi Gaona  
**Asignatura:** Desarrollo de Sistemas Informáticos · Unidad IV · UTM  
**Repositorio indicado por la estudiante:** https://github.com/MariaCeli382/Actividad8  
**Objetivo:** API REST para la gestión de casos de rescate animal. El desarrollo SPA y el despliegue público pertenecen a la Actividad 9 y no se incluyen.

## 1. Tecnologías y arquitectura

Node.js 22 o posterior, Express, PostgreSQL (motor local PGlite, distribución WebAssembly de PostgreSQL con persistencia en disco; permite ejecutar el proyecto sin instalar un servidor aparte) o PostgreSQL independiente mediante el paquete pg. SQL parametrizado, Helmet, rate limit para autenticación, contraseñas con scrypt y sesiones Bearer aleatorias almacenadas como hashes.

    Postman / cURL / panel local
           | HTTP JSON + Bearer
           v
    Express → rutas → controladores → modelo → PostgreSQL
           |                             |
           autenticación                 esquema SQL y restricciones

    backend/src/config/       Conexión
    backend/src/controllers/  Controladores
    backend/src/models/       Consultas y validación del modelo
    backend/src/routes/       Endpoints REST
    backend/src/services/     Autenticación
    backend/test/             Pruebas automatizadas
    db/schema.sql             Esquema de PostgreSQL
    docs/                     Colección Postman y evidencias de cURL
    frontend/                 Panel local complementario de verificación, sin SPA

## 2. Ejecutar en Windows (VS Code)

Instale Node.js 22+ y Git si no están instalados. Extraiga el ZIP; abra la carpeta raíz en VS Code. Abra una terminal y ejecute:

    cd backend
    npm ci
    npm run setup
    npm start

El comando setup genera backend/.env con el usuario maria y una contraseña aleatoria. Abra ese archivo localmente y copie ADMIN_PASSWORD en Postman. No muestre esa contraseña en capturas, no comparta el archivo y no lo suba a Git. Mantenga abierta la terminal con el servidor. Abra http://127.0.0.1:3000/health en el navegador; debe responder JSON con la conexión activa. El panel complementario está en http://127.0.0.1:3000/demo/ y permite revisar autenticación y CRUD.

Variables de entorno:

| Variable | Valor local / significado |
|---|---|
| PORT | 3000 |
| HOST | 127.0.0.1 (solo acceso local) |
| DB_PATH | ./data/huella; directorio persistente creado automáticamente |
| ADMIN_USER | maria |
| ADMIN_PASSWORD | Clave personal aleatoria generada por setup |
| DATABASE_URL | Opcional: conexión de PostgreSQL independiente; omitir para PGlite |

Para usar PostgreSQL independiente, cree previamente una BD y usuario con permisos de creación de tablas y defina DATABASE_URL en .env (ejemplo en .env.example). Se aplicará db/schema.sql al iniciar. Esta modalidad no fue probada en este entorno; el motor PostgreSQL local sí se probó. Si se cambia ADMIN_PASSWORD después del primer inicio, el usuario existente no cambia automáticamente: conserve su clave inicial o gestione su cambio de forma segura. Nunca elimine la carpeta de datos si desea conservar expedientes.

## 3. Modelo de datos

| Campo | Tipo / restricción |
|---|---|
| id | INTEGER, identidad, PK |
| titulo | VARCHAR(120), obligatorio |
| descripcion | VARCHAR(2000), obligatoria |
| categoria | Perro / Gato / Silvestre |
| urgencia | Alta / Media / Baja |
| estado | Rescatado / En Tratamiento / En Adopción / Adoptado |
| creado_en, actualizado_en | TIMESTAMPTZ |

Las tablas usuarios y sesiones permiten autenticar la API. Las restricciones CHECK protegen las enumeraciones también en la BD.
Se evita inyección SQL mediante parámetros. El panel usa textContent para mostrar entradas, no HTML inyectado. Esta configuración está pensada para ejecución local académica; un entorno de producción requerirá TLS, gestión de cuentas, CORS según origen, políticas de sesión y revisión de seguridad.

## 4. API REST

Las rutas /rescates requieren Authorization: Bearer TOKEN. El token se emite por /auth/login en JSON y dura 8 horas. No se debe copiar en documentación pública.

| Método | Ruta | Éxito |
|---|---|---|
| GET | /health | 200 conexión |
| POST | /auth/login | 200 sesión |
| GET | /rescates | 200 arreglo JSON |
| GET | /rescates/:id | 200 objeto JSON |
| POST | /rescates | 201 registro creado |
| PUT | /rescates/:id | 200 registro actualizado (admite campos parciales) |
| DELETE | /rescates/:id | 200 confirmación JSON |
| POST | /auth/logout | 200 cierre |

Errores: 400 datos/ID inválidos, 401 ausencia de sesión, 404 registro o ruta no encontrada, 429 exceso de intentos de autenticación, 500 error interno.

POST usa el cuerpo:
```json
{"titulo":"Cachorro encontrado en Puyo","descripcion":"Caso ficticio de prueba","categoria":"Perro","urgencia":"Alta","estado":"Rescatado"}
```

## 5. Postman y pruebas

1. Con el servidor levantado, importe docs/Huella_Actividad8.postman_collection.json.
2. En Variables de la colección, configure **password** localmente con la clave de .env y guarde. El usuario es maria y baseUrl es http://127.0.0.1:3000.
3. Ejecute las peticiones numeradas en orden. Login guarda token y POST guarda ID automáticamente; los ejemplos son ficticios. No capture el valor del token ni de la contraseña.
4. Tome capturas de GET /health, POST (201), GET listado (200), GET por ID (200), PUT (200) y DELETE (200) mostrando método, URL, estado y respuesta JSON. Tome una última captura de GET después de DELETE (404).
5. Cierre la sesión. Limpie el valor de password y de token antes de exportar o compartir.
6. Alternativamente, en Git Bash con el servidor activo, desde la raíz ejecute bash docs/pruebas-curl.sh.
7. Para repetir las pruebas automatizadas, en otra terminal: cd backend y npm test. Se usa una BD aislada temporal.

Evidencias disponibles: docs/resultados-curl.txt y docs/pruebas-automatizadas.txt son salidas reales del entorno de pruebas; las capturas de Postman deben obtenerse en la cuenta/equipo de la estudiante. No se han fabricado capturas.

## 6. GitHub y entrega

Consulte docs/Publicacion_GitHub.md. Debe existir la rama feature/backend-api y su fusión en develop. El ZIP no equivale a una publicación remota. Se debe verificar el repositorio, las ramas y la fusión antes de elaborar el PDF. El informe PDF se deja pendiente por instrucción de la estudiante.
