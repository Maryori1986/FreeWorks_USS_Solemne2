# FreeWorks — Cómo entregar en GitHub (USS)

**Se entrega solo el enlace al repositorio**, no se debe subir el ZIP al Aula.

## 1. Verifica la carpeta
Abre la carpeta `FreeWorks_USS` (la que contiene `backend`, `frontend` y `docker-compose.yml`) en VS Code. Abre una terminal en ella y ejecuta `git status` y `git log --oneline --all --graph`.

## 2. Crea un repositorio nuevo en tu cuenta
Abre https://github.com/new, inicia sesión con tu cuenta **Maryori1986**, nombre sugerido **FreeWorks_USS_Solemne2**, público o privado según los requisitos del curso; **NO** marques «Add README», `.gitignore` ni «Choose a license» (ya vienen incluidos). Presiona **Create repository**.

## 3. Vincula el proyecto local y publícalo
Desde la terminal **en la carpeta raíz del proyecto**:

```powershell
git remote add origin https://github.com/Maryori1986/FreeWorks_USS_Solemne2.git
git push -u origin main
git push origin feature/backend-api feature/frontend-dashboard feature/docker-docs
```

Si Git indica que `origin` ya existe: `git remote set-url origin https://github.com/Maryori1986/FreeWorks_USS_Solemne2.git` y repite los `push`. GitHub podría pedir que inicies sesión en el navegador; sigue las instrucciones de autenticación.

## 4. Comprueba la rúbrica Git
En GitHub: revisa **Commits** (historial de al menos 10 commits significativos), **Branches** (ramas `feature/*` publicadas), **README.md**, `.gitignore`, `Dockerfile` para frontend y backend y `docker-compose.yml`. Verifica también que **NO** aparezcan `node_modules`, `.venv`, `.env` o `db.sqlite3`.

## 5. Comprueba funcionalidad antes de entregar
Prueba en local `docker compose up --build` y http://localhost:8080. En la aplicación: crea un proyecto, añade un entregable, marca la entrega, registra un comentario, cambia el estado y prueba los filtros.

## 6. Entrega
Copia el enlace: **https://github.com/Maryori1986/FreeWorks_USS_Solemne2**

**Nota de transparencia:** el historial del ZIP contiene commits de desarrollo generados para organizar esta base de código; corresponde revisarlos, ejecutar las pruebas y continuar con tus propias modificaciones. Git permite añadir nuevos commits en `feature/*` y fusionarlos posteriormente.
