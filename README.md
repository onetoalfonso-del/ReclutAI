# ReclutAI — MVP

Ranking de CVs con IA frente a un descriptor de cargo. MVP para demo: single-tenant, carga
manual de CVs, todo corre en local (Next.js + SQLite).

## Arrancar

1. Instala dependencias (ya hecho si acabas de clonar): `npm install`
2. Copia tu API key de Anthropic en `.env.local`:
   ```
   ANTHROPIC_API_KEY=sk-ant-tu-key-real
   ```
3. `npm run dev` y abre [http://localhost:3000](http://localhost:3000)

## Qué incluye este MVP

- CRUD de descriptores de cargo (requisitos excluyentes, deseables, máximo de CVs, puntaje mínimo)
- Carga manual de CVs (PDF, DOCX, TXT)
- Extracción + matching con Claude, con explicación por candidato
- Ranking automático con estados: preseleccionado / talent pool / descartado
- Dashboard con resumen por descriptor

## Fuera de alcance en este MVP (ver roadmap de la propuesta)

Ingesta por correo o portales de empleo, multi-tenant, roles/permisos, notificaciones,
exportación de reportes, API de integración.

## Base de datos

SQLite local en `prisma/dev.db`. Para resetearla: borra el archivo y corre
`node_modules/.bin/prisma migrate dev`.
