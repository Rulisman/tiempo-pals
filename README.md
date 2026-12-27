# El tiempo en la playa de Pals

Web app con el tiempo en la Platja de Pals: viento, temperatura del aire y del agua, olas,
previsión a 7 días e histórico de 5 años. Hecha con Next.js y datos de [Open-Meteo](https://open-meteo.com/).

## Publicar en Netlify

1. En Netlify: **Add new project → Import an existing project → GitHub** y elige este repositorio.
2. Deja los valores que detecta (comando `npm run build`, se lee de `netlify.toml`) y pulsa **Deploy**.
3. Uso comercial (por ejemplo, para los clientes de un negocio): contrata un plan de Open-Meteo y añade
   la variable de entorno `OPEN_METEO_API_KEY` en *Project configuration → Environment variables*.
   Sin ella, la app usa la API gratuita, que solo se permite para uso no comercial.

Los datos pasan por `/api/tiempo/*`, que los pide a Open-Meteo y los deja en la caché de Netlify
(15 min la previsión, 30 min el mar, 12 h el histórico), así todos los visitantes comparten consulta.

## En local

```bash
npm install
npm run dev
```
