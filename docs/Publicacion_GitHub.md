# Publicar el backend en MariaCeli382/Actividad8

La rúbrica exige publicar feature/backend-api y fusionarla con develop. Estas instrucciones preservan la historia si el repositorio ya existe. No ejecute git push --force.

## Si el repositorio ya existe y contiene al menos un commit

1. En VS Code abra una terminal PowerShell en una carpeta distinta al ZIP extraído:
```powershell
git clone https://github.com/MariaCeli382/Actividad8.git
cd Actividad8
git fetch origin
git branch -a
```
2. Si aparece origin/develop: `git switch develop` (Git crea el seguimiento local si corresponde). Si no aparece: `git switch -c develop` desde la rama principal recién clonada y `git push -u origin develop`.
3. Ejecute `git switch -c feature/backend-api`. Si ya existe remotamente, use `git switch --track origin/feature/backend-api` y revise su contenido antes de continuar.
4. Copie backend/, db/, docs/, frontend/, README.md y .gitignore del ZIP a la raíz del clon. Si allí existen archivos homónimos, integre los cambios sin borrar el trabajo previo. No copie backend/node_modules, backend/.env ni backend/data.
5. Desde la raíz del clon:
```powershell
git status
git add backend db docs frontend README.md .gitignore
git diff --cached --stat
git commit -m "feat: implementar API REST de rescates y PostgreSQL"
git push -u origin feature/backend-api
```
   Tome captura del commit real y del push.
6. En GitHub, abra Pull requests → New pull request. Base: develop. Compare: feature/backend-api. Cree y fusione el PR cuando no haya conflictos; no elimine la rama.
7. Verifique que ambas ramas y el PR fusionado aparezcan en el repositorio. Tome capturas de la rama, el historial y la fusión. Si usa terminal:
```powershell
git switch develop
git pull origin develop
git log --oneline --graph --all -12
git branch -a
```

## Si Actividad8 aún no existe o está vacío

Créelo en GitHub con README (sin credenciales), después siga los pasos anteriores. Use el inicio de sesión normal de GitHub/Git Credential Manager cuando se le solicite. No comparta contraseña, código de acceso ni token personal en chat.

Enlaces a verificar únicamente después del push:
- https://github.com/MariaCeli382/Actividad8
- https://github.com/MariaCeli382/Actividad8/tree/feature/backend-api
- https://github.com/MariaCeli382/Actividad8/tree/develop

## Lista de comprobación para el futuro PDF

- Enlace al repositorio y rama; captura de fusión con develop.
- Fragmento principal de backend/src/controllers/rescate.controller.js.
- Capturas reales de las peticiones Postman (método, URL, código HTTP y JSON).
- Evidencia de conexión y esquema PostgreSQL.
- Enlace de Drive al código si el docente lo solicita según la guía.
- Formato institucional de entrega: apellido_nombre_actividad8.pdf (pendiente).
