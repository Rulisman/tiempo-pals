/*
 * Pide los datos a Open-Meteo desde el servidor y deja que la CDN de Netlify los guarde
 * en caché, así todos los clientes comparten la misma consulta.
 * Con OPEN_METEO_API_KEY (plan comercial) usa los servidores de cliente de Open-Meteo.
 */
const LAT = 41.97;
const LON = 3.205;
const SEA_LON = 3.23;

const FORECAST_QUERY =
  `latitude=${LAT}&longitude=${LON}` +
  "&elevation=5&timezone=Europe%2FMadrid&forecast_days=8&past_days=30&wind_speed_unit=kmh" +
  "&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m,is_day" +
  "&hourly=temperature_2m,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m,precipitation_probability,uv_index" +
  "&daily=weather_code,temperature_2m_max,temperature_2m_min,wind_speed_10m_max,wind_gusts_10m_max,wind_direction_10m_dominant,precipitation_probability_max,uv_index_max,sunrise,sunset,precipitation_sum";

const MARINE_QUERY =
  `latitude=${LAT}&longitude=${SEA_LON}` +
  "&timezone=Europe%2FMadrid&forecast_days=8&past_days=30" +
  "&current=sea_surface_temperature,wave_height" +
  "&hourly=sea_surface_temperature,wave_height" +
  "&daily=wave_height_max";

const ARCHIVE_DAILY =
  "precipitation_sum,temperature_2m_max,temperature_2m_min,wind_speed_10m_max,wind_gusts_10m_max,wind_direction_10m_dominant";

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export const dynamic = "force-dynamic";

function host(sub: "api" | "marine-api" | "archive-api", key: string | undefined) {
  return key ? `https://customer-${sub}.open-meteo.com` : `https://${sub}.open-meteo.com`;
}

export async function GET(req: Request, { params }: { params: Promise<{ src: string }> }) {
  const { src } = await params;
  const key = process.env.OPEN_METEO_API_KEY || undefined;
  const apikey = key ? `&apikey=${encodeURIComponent(key)}` : "";
  let url: string;
  let cacheSeconds: number;

  if (src === "forecast") {
    url = `${host("api", key)}/v1/forecast?${FORECAST_QUERY}${apikey}`;
    cacheSeconds = 15 * 60;
  } else if (src === "marine") {
    url = `${host("marine-api", key)}/v1/marine?${MARINE_QUERY}${apikey}`;
    cacheSeconds = 30 * 60;
  } else if (src === "archive") {
    const q = new URL(req.url).searchParams;
    const start = q.get("start") ?? "";
    const end = q.get("end") ?? "";
    const minYear = new Date().getUTCFullYear() - 6;
    if (!DATE.test(start) || !DATE.test(end) || start > end || Number(start.slice(0, 4)) < minYear) {
      return Response.json({ error: "Fechas no válidas" }, { status: 400 });
    }
    url =
      `${host("archive-api", key)}/v1/archive?latitude=${LAT}&longitude=${LON}&elevation=5` +
      `&start_date=${start}&end_date=${end}&daily=${ARCHIVE_DAILY}&timezone=Europe%2FMadrid&wind_speed_unit=kmh${apikey}`;
    cacheSeconds = 12 * 60 * 60;
  } else {
    return Response.json({ error: "No encontrado" }, { status: 404 });
  }

  const r = await fetch(url, { cache: "no-store" });
  if (!r.ok) {
    return Response.json({ error: "Open-Meteo no responde" }, { status: 502, headers: { "Cache-Control": "no-store" } });
  }
  const body = await r.text();
  return new Response(body, {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": `public, max-age=${Math.min(cacheSeconds, 300)}`,
      "Netlify-CDN-Cache-Control": `public, s-maxage=${cacheSeconds}, stale-while-revalidate=${cacheSeconds}, durable`,
      "Netlify-Vary": "query",
    },
  });
}
