# 🧑‍💻 Portafolio Personal - xeyt5

¡Bienvenido a mi portafolio web personal! 🌐  
Este proyecto es una **web portfolio full-stack** donde muestro quién soy, cuáles son mis proyectos y las tecnologías que manejo como desarrollador.

---

## 🚀 ¿Qué es este proyecto?

Este es mi sitio portafolio, construido con **Angular** en el frontend y un backend (por ejemplo para gestionar contenido) con **Django**, estilizado usando **TailwindCSS**.  
Aquí puedes ver mi información personal, mis proyectos destacados, tecnologías utilizadas y una galería de videos/proyectos visuales.  
El objetivo es presentar mis habilidades de forma profesional a visitantes, potenciales clientes o empleadores.

---

## 💡 Características principales

✔️ Diseñado como un escritorio Hyprland: la Waybar lleva a cada sección y cada sección es un workspace  
✔️ Ventanas en mosaico, lanzador tipo rofi (`/`) y atajos de teclado (`1`-`4`, `j`/`k` en proyectos)  
✔️ Temas Catppuccin Mocha y Latte  
✔️ Se adapta a móvil: las ventanas se apilan

Los proyectos y videos se editan en `frontend/src/app/core/data/portafolio.ts`.

---

## ▶️ Cómo correrlo

```sh
# Backend, en http://localhost:8000
cd backend
uv venv venv && uv pip install --python venv/bin/python -r requirements.txt
venv/bin/python manage.py migrate
venv/bin/python manage.py sembrar_contenido  # contenido inicial; solo llena tablas vacías
venv/bin/python manage.py createsuperuser    # tu usuario para entrar al panel en /auth/login
venv/bin/python manage.py runserver

# Frontend, en http://localhost:4200
cd frontend
npm install
npm start
```

---

## 🛠️ Tecnologías

Este proyecto utiliza:

### Frontend
* **Angular** – Framework principal de la aplicación  
* **TailwindCSS** – Estilos utilitarios  
* HTML, CSS/SCSS, TypeScript

### Backend
* **Django** – API y lógica del servidor (si aplica)

### Herramientas
* Git & GitHub  
* VS Code  
* Devicons y otros recursos visuales  
* (Opcional) GitHub Pages o Vercel para deploy

---

## 📁 Estructura de carpetas

```text
/frontend/       # Aplicación Angular
/backend/        # API Django o servidor 
assets/          # Imágenes, videos y recursos estáticos
src/             # Código fuente frontend
README.md        # Este archivo
.gitignore       # Archivos ignorados por Git
