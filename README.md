# 🌊🎵 MusicKrillion

Juego web de **trivia musical y respuestas raras** inspirado en **Krillion**, diseñado para jugar en familia combinando dos repertorios musicales (**Solo Papás**, **Solo Leo** o **Mixto Familiar**) con filtros por **género** y **década**.

## ✨ Modos de juego

- **Krillion Musical (Respuesta Rara):** 7 rondas abiertas sin opciones múltiples. Acertar es solo el comienzo: cuanto menos común sea tu respuesta (desde *Superficie* hasta *One in a Krillion!*), más puntos sumas y más profundo llegas (hasta 7,000 m). Incluye validador inteligente tolerante a acentos, errores de dedo y apodos.
- **Trivia Musical + Clips de Audio (3s → 5s → 10s):** Preguntas de una sola respuesta correcta con fragmentos reales de canciones (3s = 100 pts, 5s = 70 pts, 10s = 40 pts), álbumes, años de lanzamiento y portadas borrosas. Disponible en **4 opciones múltiples** o **Modo Experto** (escribiendo con autocompletado).
- **Reto Diario (*Daily Dive*):** Las mismas 7 preguntas cada día para comparar puntajes por WhatsApp sin spoilers.

## 🧱 Arquitectura del Monorepo

Código separado por capas y responsabilidades (sin mezclar frontend, backend ni contratos):

```text
MusicKrillion/
├── apps/
│   ├── frontend/        # React 19 + Vite + TypeScript + Framer Motion + Vanilla CSS
│   └── backend/         # Node.js + Express + TypeScript (routes -> controllers -> services -> engine)
├── packages/
│   └── shared/          # Tipos TypeScript y constantes compartidas entre Front y Back
├── scripts/             # Pipeline ETL para curar los .txt y enriquecer el catálogo vía Deezer
├── api/                 # Entrypoint serverless para Vercel (/api/index.ts)
└── vercel.json          # Configuración lista para despliegue en Vercel
```

## 🚀 Desarrollo local

Requisitos: **Node.js 20+** y **pnpm**.

```bash
# 1. Instalar dependencias
pnpm install

# 2. Compilar el paquete compartido
pnpm --filter @musickrillion/shared build

# 3. Levantar backend (puerto 3001) y frontend (puerto 5173) en paralelo
pnpm dev
```

Abre `http://localhost:5173` en tu navegador.

### Comandos útiles

```bash
pnpm test              # Ejecuta pruebas unitarias del motor (Vitest)
pnpm build             # Compila shared, backend y frontend para producción
pnpm catalog:curate    # Regenera artists-seed.json desde las listas .txt
pnpm catalog:enrich    # Re-enriquece catalog.json desde la API pública de Deezer
```

## ☁️ Despliegue en Vercel

1. Entra a [vercel.com](https://vercel.com) e importa el repositorio `leonardo-9206/MusicKrillion`.
2. Vercel detectará automáticamente `vercel.json` (frontend SPA en `apps/frontend/dist` + API serverless en `api/index.ts`).
3. No necesitas variables de entorno obligatorias ni base de datos externa para empezar a jugar.
