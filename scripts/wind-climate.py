"""Días navegables por mes en la Platja de Pals (histórico horario de Open-Meteo).
Un día cuenta si entre las 10 y las 19 h hay al menos 3 horas con viento medio >= 12 nudos.
Uso: python3 scripts/wind-climate.py  (escribe lib/wind-climate.json)"""
import collections, datetime, json, urllib.request

LAT, LON = 41.97, 3.205
SHORE_NORMAL = 80  # la playa mira al mar hacia el este (≈ 80°)
end = datetime.date.today() - datetime.timedelta(days=7)
start = datetime.date(2021, 1, 1)
url = (f"https://archive-api.open-meteo.com/v1/archive?latitude={LAT}&longitude={LON}&elevation=5"
       f"&start_date={start}&end_date={end}&hourly=wind_speed_10m,wind_direction_10m,wind_gusts_10m"
       "&wind_speed_unit=kn&timezone=Europe%2FMadrid")
h = json.load(urllib.request.urlopen(url, timeout=180))["hourly"]

def side(d):
    """0 = de mar (onshore) … 180 = de tierra (offshore)"""
    return abs((d - SHORE_NORMAL + 540) % 360 - 180)

def sector(d):
    return ["N", "NE", "E", "SE", "S", "SW", "W", "NW"][int(((d + 22.5) % 360) // 45)]

days = collections.defaultdict(list)
for t, v, d, g in zip(h["time"], h["wind_speed_10m"], h["wind_direction_10m"], h["wind_gusts_10m"]):
    if v is None or d is None:
        continue
    hr = int(t[11:13])
    if 10 <= hr <= 19:
        days[t[:10]].append((v, d, g))

per = collections.defaultdict(lambda: {"days": 0, "ride12": 0, "ride20": 0, "off": 0, "dirs": collections.Counter()})
for day, hrs in days.items():
    if len(hrs) < 10:
        continue
    m = int(day[5:7]); p = per[m]; p["days"] += 1
    good = [x for x in hrs if x[0] >= 12]
    if len(good) >= 3:
        p["ride12"] += 1
        p["dirs"][collections.Counter(sector(x[1]) for x in good).most_common(1)[0][0]] += 1
        if sum(side(x[1]) > 112 for x in good) * 2 > len(good):
            p["off"] += 1
    if sum(x[0] >= 16 for x in hrs) >= 3:
        p["ride20"] += 1

months = []
for m in range(1, 13):
    p = per[m]; n = p["days"]
    months.append({
        "m": m,
        "ride12": round(100 * p["ride12"] / n),  # % de días con ≥3 h de ≥12 kn
        "ride16": round(100 * p["ride20"] / n),  # % de días con ≥3 h de ≥16 kn
        "offshore": round(100 * p["off"] / max(p["ride12"], 1)),  # de esos, % con viento de tierra
        "dirs": {k: round(100 * v / max(p["ride12"], 1)) for k, v in p["dirs"].most_common(3)},
    })
out = {"from": str(start), "to": str(end), "months": months}
json.dump(out, open("lib/wind-climate.json", "w"), indent=1)
for mo in months:
    print(mo)
