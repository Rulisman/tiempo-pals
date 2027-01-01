"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import type { Map as LMap, TileLayer } from "leaflet";
import "leaflet/dist/leaflet.css";
import { usePrefs } from "./prefs";
import { RADAR } from "@/lib/radar";

/* Radar de lluvia de RainViewer sobre el mapa de OpenStreetMap (oscurecido con CSS), centrado en Pals */
const PALS: [number, number] = [41.97, 3.205];
const API = "https://api.rainviewer.com/public/weather-maps.json";
/* La API gratuita solo sirve hasta el zoom 7: por encima se amplía la imagen */
const RADAR_MAX_NATIVE = 7;
const STEP_MS = 700;

type Frame = { time: number; path: string };

/* compact: versión de la portada. Se carga al acercarse a la pantalla, se anima sola
   y no atrapa el dedo al desplazar la página (el mapa no se arrastra ni se amplía) */
export default function RadarMap({ compact = false }: { compact?: boolean }) {
  const { lang, t } = usePrefs();
  const T = RADAR[lang];
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<LMap | null>(null);
  const layers = useRef<TileLayer[]>([]);
  const [frames, setFrames] = useState<Frame[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [near, setNear] = useState(!compact);

  useEffect(() => {
    if (near || !box.current) return;
    const io = new IntersectionObserver((e) => {
      if (e.some((x) => x.isIntersecting)) {
        setNear(true);
        io.disconnect();
      }
    }, { rootMargin: "300px" });
    io.observe(box.current);
    return () => io.disconnect();
  }, [near]);

  /* Mapa y capas del radar */
  useEffect(() => {
    if (!near) return;
    let alive = true;
    (async () => {
      try {
        const [L, res] = await Promise.all([import("leaflet"), fetch(API)]);
        if (!res.ok) throw new Error(String(res.status));
        const data = await res.json();
        const past: Frame[] = data?.radar?.past ?? [];
        if (!alive || !box.current || !past.length) throw new Error("sin imágenes");
        const still = compact ? { dragging: false, touchZoom: false, scrollWheelZoom: false, doubleClickZoom: false, boxZoom: false, keyboard: false } : {};
        const m = L.map(box.current, { center: PALS, zoom: compact ? 7 : 8, minZoom: 5, maxZoom: 10, zoomControl: !compact, attributionControl: true, ...still });
        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
          maxZoom: 10,
          className: "radar-base",
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        }).addTo(m);
        layers.current = past.map((f, i) =>
          L.tileLayer(`${data.host}${f.path}/256/{z}/{x}/{y}/2/1_1.png`, {
            opacity: i === past.length - 1 ? 0.8 : 0,
            maxNativeZoom: RADAR_MAX_NATIVE,
            maxZoom: 10,
            zIndex: 10,
            attribution: i === 0 ? '<a href="https://www.rainviewer.com/">RainViewer</a>' : undefined,
          }).addTo(m),
        );
        L.circleMarker(PALS, { radius: 7, color: "#fff", weight: 2, fillColor: "#f59e0b", fillOpacity: 1 })
          .bindTooltip(T.pals, { permanent: true, direction: "right", offset: [8, 0], className: "radar-label" })
          .addTo(m);
        map.current = m;
        setFrames(past);
        setIdx(past.length - 1);
        if (compact) setPlaying(true);
      } catch {
        if (alive) setFailed(true);
      }
    })();
    return () => {
      alive = false;
      map.current?.remove();
      map.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [near]);

  /* Mostrar solo la imagen elegida */
  useEffect(() => {
    layers.current.forEach((l, i) => l.setOpacity(i === idx ? 0.8 : 0));
  }, [idx]);

  /* Animación: avanza una imagen cada 0,7 s y se para un poco en la última */
  useEffect(() => {
    if (!playing || !frames) return;
    const last = frames.length - 1;
    const id = setTimeout(() => setIdx((i) => (i >= last ? 0 : i + 1)), idx === last ? STEP_MS * 3 : STEP_MS);
    return () => clearTimeout(id);
  }, [playing, idx, frames]);

  const frame = frames?.[idx];
  const mins = frame ? Math.max(0, Math.round((Date.now() / 1000 - frame.time) / 60)) : 0;
  const clock = frame ? new Intl.DateTimeFormat(t.locale, { hour: "2-digit", minute: "2-digit" }).format(new Date(frame.time * 1000)) : "";
  const btn = "inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/10 hover:bg-white/20 focus-visible:outline-3 focus-visible:outline-orange-400 disabled:opacity-40";

  return (
    <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#0d1b2e]">
      <div className={`relative ${compact ? "h-[300px]" : "h-[60vh] max-h-[520px] min-h-[360px]"}`}>
        <div ref={box} className="absolute inset-0" role="img" aria-label={T.h1} />
        {!frames && !failed && <div className="absolute inset-0 grid place-items-center text-sky-100">{T.loading}</div>}
        {failed && <div className="absolute inset-0 grid place-items-center p-6 text-center text-sky-100">{T.error}</div>}
      </div>
      <div className="flex flex-wrap items-center gap-3 p-3">
        <button className={btn} onClick={() => setPlaying((p) => !p)} disabled={!frames} aria-label={playing ? T.pause : T.play}>
          {playing ? <Pause width={20} height={20} aria-hidden /> : <Play width={20} height={20} aria-hidden />}
        </button>
        {!compact && (<>
        <button className={btn} onClick={() => { setPlaying(false); setIdx((i) => Math.max(0, i - 1)); }} disabled={!frames || idx === 0} aria-label={T.prev}>
          <ChevronLeft width={20} height={20} aria-hidden />
        </button>
        <button className={btn} onClick={() => { setPlaying(false); setIdx((i) => Math.min((frames?.length ?? 1) - 1, i + 1)); }} disabled={!frames || idx === (frames?.length ?? 1) - 1} aria-label={T.next}>
          <ChevronRight width={20} height={20} aria-hidden />
        </button>
        </>)}
        <div className="min-w-0 flex-1" aria-live="polite">
          {frame && (
            <>
              <div className="text-lg font-bold leading-tight">{clock}</div>
              <div className="text-sm text-sky-200">{mins <= 5 ? `${T.latest} · ${T.now}` : T.ago(mins)}</div>
            </>
          )}
        </div>
      </div>
      {frames && !compact && (
        <input
          type="range"
          min={0}
          max={frames.length - 1}
          value={idx}
          onChange={(e) => { setPlaying(false); setIdx(Number(e.target.value)); }}
          aria-label={T.h1}
          className="mx-3 mb-3 block w-[calc(100%-1.5rem)] accent-amber-400"
        />
      )}
    </div>
  );
}
