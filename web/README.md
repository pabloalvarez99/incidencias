# Incidencias, web

Frontend en Next.js 16 del proyecto Incidencias. Se despliega como el proyecto `mch-incidencias` de Vercel. La arquitectura, las variables, el despliegue y la guía para el negocio están en el [README raíz](../README.md).

Corre todo desde esta carpeta. `npm run dev` deja la web en http://localhost:3000 y reenvía `/api/*` a `API_URL`. En desarrollo `API_URL` vale `http://127.0.0.1:3001` y vive en `.env.local`, que nunca va a git. Créalo a mano o bájalo con `vercel env pull .env.local`.

```sh
npm install
npm run dev
npm run build
npm run lint
vercel deploy --prod
```
