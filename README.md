# 📊 GitHub Visualizer

[![CI](https://github.com/whaixiao/github-visualizer/actions/workflows/ci.yml/badge.svg)](https://github.com/whaixiao/github-visualizer/actions/workflows/ci.yml)
![React](https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white)
![Recharts](https://img.shields.io/badge/Recharts-8884d8?style=flat-square)

**[▶ Probar la demo](https://whaixiao.github.io/github-visualizer/)**

Explorador de perfiles de GitHub: busca cualquier usuario y obtén sus lenguajes, repositorios destacados y su actividad a lo largo de los años. Usa solo la API pública de GitHub, sin backend.

![Perfil analizado: estadísticas, gráfico de lenguajes, repos por año y lista de repositorios](docs/screenshots/github-visualizer.png)

## ✨ Funcionalidades

- **Perfil completo**: avatar, bio, ubicación, empresa, web, antigüedad, seguidores y seguidos.
- **Estadísticas**: repositorios, estrellas y forks totales. Los forks se excluyen por defecto y se pueden incluir con un interruptor.
- **Gráfico de lenguajes** (donut) con los colores oficiales de GitHub. **Al pulsar un lenguaje se filtran los repositorios.**
- **Repositorios creados por año**, sin huecos entre años.
- **Lista de repositorios** ordenable por estrellas, forks o actividad reciente, con etiquetas de *fork* y *archivado* y paginación "Ver más".
- **URLs compartibles** (`?user=torvalds`) y **búsquedas recientes**.
- **Errores claros**: usuario inexistente, nombre no válido, sin conexión y **límite de la API** (indica cuándo se podrá volver a buscar).
- **Interfaz accesible**: skeleton de carga, `aria-live`, controles con teclado y respeto a `prefers-reduced-motion`.

## ⚙️ Cómo funciona

```
Búsqueda ──▶ lib/github.ts ──▶ API de GitHub (/users/:u + /users/:u/repos paginado)
                 │                     │
                 │  caché localStorage (TTL 10 min, solo los campos necesarios)
                 ▼
          lib/analysis.ts  (funciones puras, con tests)
          languageStats · reposByYear · totals · sortRepos
                 ▼
          Componentes React + Recharts
```

- **Paginación**: sigue la cabecera `Link` de la API hasta 500 repositorios (5 páginas). Si el usuario tiene más, la app lo indica.
- **Límite de peticiones**: sin token, GitHub permite 60 peticiones/hora. La caché de 10 minutos evita repetir peticiones, y la cabecera `x-ratelimit-reset` se usa para avisar de cuándo se libera el límite.
- **Separación de responsabilidades**: la lógica de datos (`lib/`) no depende de React y está cubierta con tests (`node:test`).

## 🚀 Puesta en marcha

```bash
cd frontend
pnpm install
pnpm dev        # http://localhost:5173
```

## 🧪 Calidad

```bash
pnpm lint       # ESLint + typescript-eslint
pnpm test       # tests de la lógica de análisis
pnpm build      # comprobación de tipos + build de producción
```

GitHub Actions ejecuta los tres pasos en cada push y pull request, y cada push a `main` publica la demo en GitHub Pages.

## 📁 Estructura

```
frontend/src/
├── lib/
│   ├── github.ts        # Cliente de la API: errores tipados, paginación y caché
│   ├── analysis.ts      # Transformaciones de datos (puras)
│   ├── colors.ts        # Colores de lenguajes de GitHub
│   └── format.ts        # Fechas relativas
├── components/          # SearchBar, ProfileCard, Charts, RepoList
└── App.tsx
```
