/*
 * Worker de Cloudflare: sirve la web estática (out/) y, en /api/tiempo/*, pide los datos
 * a Open-Meteo y los guarda en la caché de Cloudflare para que todos los visitantes compartan consulta.
 * Con el secreto OPEN_METEO_API_KEY (plan comercial) usa los servidores de cliente de Open-Meteo.
 */
import { TR_LANGS, translateAemet, type TrLang } from "../lib/aemet-translate";

interface Env {
  ASSETS: Fetcher;
  AI?: Ai;
  OPEN_METEO_API_KEY?: string;
}

const LAT = 41.97;
const LON = 3.205;
const SEA_LON = 3.23;

const FORECAST_QUERY =
  `latitude=${LAT}&longitude=${LON}` +
  "&elevation=5&timezone=Europe%2FMadrid&forecast_days=16&past_days=30&wind_speed_unit=kmh" +
  "&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m,is_day" +
  "&hourly=temperature_2m,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m,precipitation_probability,uv_index" +
  "&daily=weather_code,temperature_2m_max,temperature_2m_min,wind_speed_10m_max,wind_gusts_10m_max,wind_direction_10m_dominant,precipitation_probability_max,uv_index_max,sunrise,sunset,precipitation_sum";

const MARINE_QUERY =
  `latitude=${LAT}&longitude=${SEA_LON}` +
  "&timezone=Europe%2FMadrid&forecast_days=10&past_days=30" +
  "&current=sea_surface_temperature,wave_height,wave_period,swell_wave_height,swell_wave_period" +
  "&hourly=sea_surface_temperature,wave_height,wave_period" +
  "&daily=wave_height_max";

const ARCHIVE_DAILY =
  "precipitation_sum,temperature_2m_max,temperature_2m_min,wind_speed_10m_max,wind_gusts_10m_max,wind_direction_10m_dominant";

/* security.txt (RFC 9116): a quién avisar de un fallo de seguridad. Renovar «Expires» cada año. */
const SECURITY_TXT = [
  "Contact: mailto:raulblazquez74@gmail.com",
  "Expires: 2027-12-30T00:00:00.000Z",
  "Preferred-Languages: es, ca, en",
  "Canonical: https://meteopals.com/.well-known/security.txt",
  "",
].join("\n");

/* Mismo orden que MODELS en lib/models.ts */
const MODEL_KEYS = "icon_seamless,meteofrance_seamless,ecmwf_ifs025,ecmwf_aifs025_single,gfs_seamless";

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
  /* Cinco modelos a la vez para el indicador «¿coinciden los modelos?» de la página de kite */
  if (src === "modelos")
    return {
      upstream:
        `${host("api", key)}/v1/forecast?latitude=${LAT}&longitude=${LON}&elevation=5&timezone=Europe%2FMadrid` +
        `&forecast_days=7&wind_speed_unit=kn&hourly=wind_speed_10m,wind_direction_10m&models=${MODEL_KEYS}${apikey}`,
      ttl: 60 * 60,
    };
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


/* ---------- Avisos oficiales (AEMET, publicados en Meteoalarm) ---------- */
/* Zonas de AEMET que cubren Pals: «Costa - Ampurdán» (ES890) y «Ampurdán» (ES184) */
const WARN_ZONES = ["ES890", "ES184"];
const METEOALARM = "https://feeds.meteoalarm.org/api/v1/warnings/feeds-spain";

type Warning = {
  level: number; kind: string; zone: "coast" | "land"; onset: string; expires: string; es: string; en: string; web: string;
  /* Detalle traducido a cada idioma y si es traducción automática (IA) o de frases fijas */
  tr?: Partial<Record<TrLang, string>>;
  auto?: Partial<Record<TrLang, boolean>>;
};

const AI_MODEL = "@cf/meta/llama-3.3-70b-instruct-fp8-fast";
const AI_LANG: Record<TrLang, string> = { ca: "Catalan", en: "English", fr: "French", de: "German", nl: "Dutch" };

/* Traducción automática con la IA de Cloudflare, guardada una semana por texto e idioma */
async function aiTranslate(env: Env, ctx: ExecutionContext, text: string, l: TrLang): Promise<string | null> {
  if (!env.AI || !text) return null;
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${l}|${text}`));
  const h = [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 32);
  const key = new Request(`https://meteopals.com/__tr/v2/${h}`);
  const hit = await caches.default.match(key);
  if (hit) return hit.text();
  try {
    /* Un modelo de lenguaje traduce los términos meteorológicos mucho mejor que un traductor básico
       (m2m100 traducía «granizo» por «arcoíris») */
    const r = (await env.AI.run(AI_MODEL as any, {
      temperature: 0,
      max_tokens: 400,
      messages: [
        {
          role: "system",
          content: `You translate official Spanish weather warnings from AEMET into ${AI_LANG[l]} for beach visitors. Use correct meteorological terms (granizo = hail, mar de fondo = swell, rachas = gusts, tormentas = thunderstorms). Keep all numbers and units. Reply with the translation only, no quotes or notes.`,
        },
        { role: "user", content: text },
      ],
    })) as { response?: string };
    const out = r?.response?.trim().replace(/^["«]|["»]$/g, "");
    if (!out) return null;
    ctx.waitUntil(caches.default.put(key, new Response(out, { headers: { "Cache-Control": "public, s-maxage=604800" } })));
    return out;
  } catch {
    return null;
  }
}

async function translateWarnings(ws: Warning[], env: Env, ctx: ExecutionContext): Promise<Warning[]> {
  return Promise.all(
    ws.map(async (w) => {
      const tr: Partial<Record<TrLang, string>> = {};
      const auto: Partial<Record<TrLang, boolean>> = {};
      await Promise.all(
        TR_LANGS.map(async (l) => {
          const fixed = translateAemet(w.es, l);
          if (fixed) tr[l] = fixed;
          else {
            const ai = await aiTranslate(env, ctx, w.es, l);
            if (ai) {
              tr[l] = ai;
              auto[l] = true;
            }
          }
        }),
      );
      return { ...w, tr, auto };
    }),
  );
}

/* El feed de España pesa ~1,5 MB: solo se interpretan los avisos que mencionan las zonas de Pals */
function warningsFrom(text: string, now: number): Warning[] {
  const out = new Map<string, Warning>();
  let i = text.indexOf('{"alert"');
  while (i >= 0) {
    /* Busca el final del objeto contando llaves fuera de las cadenas */
    let depth = 0, inStr = false, j = i;
    for (; j < text.length; j++) {
      const c = text[j];
      if (inStr) {
        if (c === "\\") j++;
        else if (c === '"') inStr = false;
      } else if (c === '"') inStr = true;
      else if (c === "{") depth++;
      else if (c === "}" && --depth === 0) break;
    }
    const chunk = text.slice(i, j + 1);
    if (WARN_ZONES.some((z) => chunk.includes(`"${z}"`))) {
      try {
        const a = JSON.parse(chunk).alert;
        if (a.msgType !== "Cancel") {
          const infos: any[] = a.info ?? [];
          const es = infos.find((x) => String(x.language).startsWith("es")) ?? infos[0];
          const en = infos.find((x) => String(x.language).startsWith("en")) ?? es;
          const codes: string[] = (es?.area ?? []).flatMap((ar: any) => (ar.geocode ?? []).map((g: any) => String(g.value)));
          const inZone = codes.some((c) => WARN_ZONES.includes(c));
          const par = Object.fromEntries((es?.parameter ?? []).map((x: any) => [x.valueName, String(x.value)]));
          const level = Number(String(par.awareness_level ?? "").split(";")[0]);
          const expires = Date.parse(es?.expires ?? "");
          if (inZone && level >= 2 && expires > now) {
            const kind = String(par.awareness_type ?? "").split(";")[1]?.trim() ?? "";
            const zone: "coast" | "land" = codes.includes("ES890") ? "coast" : "land";
            const w = { level, kind, zone, onset: es.onset, expires: es.expires, es: es.description ?? "", en: en?.description ?? "", web: es.web ?? "https://www.aemet.es/es/eltiempo/prediccion/avisos" };
            /* Varias actualizaciones del mismo aviso: se queda la de nivel más alto */
            const k = `${kind}|${zone}|${w.onset}`;
            if (!out.has(k) || out.get(k)!.level < level) out.set(k, w);
          }
        }
      } catch {}
    }
    i = text.indexOf('{"alert"', j + 1);
  }
  return [...out.values()].sort((a, b) => a.onset.localeCompare(b.onset));
}

/* ---------- Estado oficial de las playas de Pals (Generalitat, datos abiertos) ---------- */
const BEACHES =
  "https://analisi.transparenciacatalunya.cat/resource/4baz-cjv2.json?" +
  new URLSearchParams({
    $select: "platja,temps_data,estat_data,estat_bandera,estat_motiubandera,estat_meduses,estat_estatmar,estat_transparenciaaigua",
    $where: "municipi_municipi='Pals' AND temps_data IS NOT NULL",
    $order: "temps_data DESC",
    $limit: "4",
  }).toString();

async function cached(url: URL, ctx: ExecutionContext, ttl: number, make: () => Promise<unknown>): Promise<Response> {
  const cacheKey = new Request(url.toString(), { method: "GET" });
  const hit = await caches.default.match(cacheKey);
  if (hit) return hit;
  let body: unknown;
  try {
    body = await make();
  } catch {
    return json({ error: "Fuente oficial no disponible" }, 502);
  }
  const res = new Response(JSON.stringify(body), {
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": `public, max-age=${Math.min(ttl, 300)}, s-maxage=${ttl}` },
  });
  ctx.waitUntil(caches.default.put(cacheKey, res.clone()));
  return res;
}

async function official(src: string, url: URL, env: Env, ctx: ExecutionContext): Promise<Response | null> {
  if (src === "avisos")
    return cached(url, ctx, 15 * 60, async () => {
      const r = await fetch(METEOALARM, { cf: { cacheTtl: 600, cacheEverything: true } });
      if (!r.ok) throw new Error("meteoalarm");
      return { warnings: await translateWarnings(warningsFrom(await r.text(), Date.now()), env, ctx) };
    });
  if (src === "platges")
    return cached(url, ctx, 30 * 60, async () => {
      const r = await fetch(BEACHES);
      if (!r.ok) throw new Error("platges");
      const rows = (await r.json()) as Record<string, string>[];
      /* Solo el último parte de cada playa */
      const last = new Map<string, Record<string, string>>();
      for (const x of rows) if (!last.has(x.platja)) last.set(x.platja, x);
      return {
        beaches: [...last.values()].map((x) => ({
          name: x.platja,
          date: (x.temps_data ?? "").slice(0, 10),
          flag: x.estat_bandera ?? "",
          reason: x.estat_motiubandera && x.estat_motiubandera !== "N/A" ? x.estat_motiubandera : "",
          jellyfish: x.estat_meduses && x.estat_meduses !== "N/A" ? x.estat_meduses : "",
          sea: x.estat_estatmar ?? "",
          water: x.estat_transparenciaaigua ?? "",
        })),
      };
    });
  return null;
}

async function tiempo(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  if (request.method !== "GET") return json({ error: "Método no permitido" }, 405);
  const url = new URL(request.url);
  const off = await official(url.pathname.slice("/api/tiempo/".length), new URL(url.origin + url.pathname), env, ctx);
  if (off) return off;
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
    /* http:// → https:// y www o workers.dev → meteopals.com, en una sola redirección */
    const local = url.hostname === "localhost" || url.hostname === "127.0.0.1";
    if ((url.protocol === "http:" && !local) || url.hostname === `www.${CANONICAL_HOST}` || url.hostname.endsWith(".workers.dev")) {
      url.hostname = CANONICAL_HOST;
      url.protocol = "https:";
      url.port = "";
      return Response.redirect(url.toString(), 301);
    }
    if (url.pathname.startsWith("/api/tiempo/")) return tiempo(request, env, ctx);
    if (url.pathname === "/.well-known/security.txt" || url.pathname === "/security.txt")
      return new Response(SECURITY_TXT, {
        headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=86400" },
      });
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
