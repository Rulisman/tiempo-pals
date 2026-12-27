/*
 * Worker de Cloudflare: sirve la web estática (out/) y, en /api/tiempo/*, pide los datos
 * a Open-Meteo y los guarda en la caché de Cloudflare para que todos los visitantes compartan consulta.
 * Con el secreto OPEN_METEO_API_KEY (plan comercial) usa los servidores de cliente de Open-Meteo.
 */
interface Env {
  ASSETS: Fetcher;
  OPEN_METEO_API_KEY?: string;
}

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

const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });

function host(sub: "api" | "marine-api" | "archive-api", key: string | undefined) {
  return key ? `https://customer-${sub}.open-meteo.com` : `https://${sub}.open-meteo.com`;
}

/* Devuelve la URL de Open-Meteo y cuántos segundos se puede guardar, o una respuesta de error */
function target(url: URL, key: string | undefined): { upstream: string; ttl: number } | Response {
  const src = url.pathname.slice("/api/tiempo/".length);
  const apikey = key ? `&apikey=${encodeURIComponent(key)}` : "";
  if (src === "forecast") return { upstream: `${host("api", key)}/v1/forecast?${FORECAST_QUERY}${apikey}`, ttl: 15 * 60 };
  if (src === "marine") return { upstream: `${host("marine-api", key)}/v1/marine?${MARINE_QUERY}${apikey}`, ttl: 30 * 60 };
  if (src === "archive") {
    const start = url.searchParams.get("start") ?? "";
    const end = url.searchParams.get("end") ?? "";
    const minYear = new Date().getUTCFullYear() - 6;
    if (!DATE.test(start) || !DATE.test(end) || start > end || Number(start.slice(0, 4)) < minYear) {
      return json({ error: "Fechas no válidas" }, 400);
    }
    return {
      upstream:
        `${host("archive-api", key)}/v1/archive?latitude=${LAT}&longitude=${LON}&elevation=5` +
        `&start_date=${start}&end_date=${end}&daily=${ARCHIVE_DAILY}&timezone=Europe%2FMadrid&wind_speed_unit=kmh${apikey}`,
      ttl: 12 * 60 * 60,
    };
  }
  return json({ error: "No encontrado" }, 404);
}

async function tiempo(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  if (request.method !== "GET") return json({ error: "Método no permitido" }, 405);
  const url = new URL(request.url);
  const t = target(url, env.OPEN_METEO_API_KEY || undefined);
  if (t instanceof Response) return t;

  /* La clave de caché es nuestra propia URL (sin la clave de Open-Meteo) */
  const cacheKey = new Request(url.toString(), { method: "GET" });
  const cache = caches.default;
  const hit = await cache.match(cacheKey);
  if (hit) return hit;

  const r = await fetch(t.upstream, { cf: { cacheTtl: t.ttl, cacheEverything: true } });
  if (!r.ok) return json({ error: "Open-Meteo no responde" }, 502);
  const res = new Response(r.body, {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": `public, max-age=${Math.min(t.ttl, 300)}, s-maxage=${t.ttl}`,
    },
  });
  ctx.waitUntil(cache.put(cacheKey, res.clone()));
  return res;
}

/* Dirección oficial: workers.dev y www redirigen aquí para que Google vea una sola web */
const CANONICAL_HOST = "meteopals.com";

/* Idiomas: meteopals.com/ lleva a /es, /ca, /en, /fr, /de o /nl según la cookie o el idioma del navegador */
const LANGS = ["es", "ca", "en", "fr", "de", "nl"];
const DEFAULT_LANG = "en";

function pickLang(request: Request): string {
  const cookie = request.headers.get("Cookie") ?? "";
  const m = cookie.match(/(?:^|;\s*)meteopals_lang=([a-z]{2})/);
  if (m && LANGS.includes(m[1])) return m[1];
  const prefs = (request.headers.get("Accept-Language") ?? "")
    .split(",")
    .map((part) => {
      const [tag, ...rest] = part.trim().toLowerCase().split(";");
      const q = rest.find((x) => x.trim().startsWith("q="));
      return { l: tag.slice(0, 2), q: q ? Number(q.trim().slice(2)) || 0 : 1 };
    })
    .filter((x) => x.l)
    .sort((a, b) => b.q - a.q);
  return prefs.find((x) => LANGS.includes(x.l))?.l ?? DEFAULT_LANG;
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    if (url.hostname === `www.${CANONICAL_HOST}` || url.hostname.endsWith(".workers.dev")) {
      url.hostname = CANONICAL_HOST;
      url.protocol = "https:";
      url.port = "";
      return Response.redirect(url.toString(), 301);
    }
    if (url.pathname.startsWith("/api/tiempo/")) return tiempo(request, env, ctx);
    if (url.pathname === "/" || url.pathname === "/index.html") {
      const to = new URL(`/${pickLang(request)}${url.search}`, url);
      return new Response(null, {
        status: 302,
        headers: { Location: to.toString(), Vary: "Accept-Language, Cookie", "Cache-Control": "private, no-store" },
      });
    }
    /* /es/ → /es (una sola dirección por página) */
    if (url.pathname.length > 1 && url.pathname.endsWith("/")) {
      url.pathname = url.pathname.replace(/\/+$/, "");
      return Response.redirect(url.toString(), 301);
    }
    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
