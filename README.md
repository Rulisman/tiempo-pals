# MeteoPals · El tiempo en la playa de Pals

Web en seis idiomas (/es, /ca, /en, /fr, /de, /nl). La portada `meteopals.com/` lleva a cada visitante a su idioma
(cookie `meteopals_lang` si lo eligió a mano; si no, el idioma del navegador; inglés por defecto).
Los textos están en `lib/dict/` (el castellano, `es.ts`, es el modelo).

Web app con el tiempo en la Platja de Pals: viento, temperatura del aire y del agua, olas,
previsión a 7 días e histórico de 5 años. Hecha con Next.js (exportada como web estática) y
datos de [Open-Meteo](https://open-meteo.com/), publicada en Cloudflare Workers.

## Publicar en Cloudflare

1. En el panel de Cloudflare: **Workers & Pages → Create → Import a repository** (o *Connect to Git*)
   y elige este repositorio de GitHub.
2. Comprueba estos valores y pulsa **Deploy**:
   - Build command: `npm run build`
   - Deploy command: `npx wrangler deploy`
3. Uso comercial (por ejemplo, para los clientes de un negocio): contrata un plan de Open-Meteo y añade
   el secreto `OPEN_METEO_API_KEY` en *Settings → Variables and Secrets* del worker.
   Sin él, la app usa la API gratuita, que solo se permite para uso no comercial.

## Cómo funciona

- `next build` genera la web estática en `out/`.
- `worker/index.ts` sirve esa carpeta y responde en `/api/tiempo/forecast`, `/api/tiempo/marine` y
  `/api/tiempo/archive`: pide los datos a Open-Meteo y los guarda en la caché de Cloudflare
  (15 min la previsión, 30 min el mar, 12 h el histórico), así todos los visitantes comparten consulta.

## En local

```bash
npm install
npm run preview   # compila y arranca el worker en http://localhost:8787
```
