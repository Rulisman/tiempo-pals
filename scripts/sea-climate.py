"""Calcula la temperatura del mar por meses en Pals a partir del modelo marino de Open-Meteo.
Uso: python3 scripts/sea-climate.py  (escribe lib/sea-climate.json)"""
import collections, datetime, json, statistics, urllib.request

LAT, LON = 41.97, 3.23
today = datetime.date.today()
end = today - datetime.timedelta(days=1)
url = (f"https://marine-api.open-meteo.com/v1/marine?latitude={LAT}&longitude={LON}"
       f"&start_date=2022-11-01&end_date={end}&hourly=sea_surface_temperature&timezone=Europe%2FMadrid")
d = json.load(urllib.request.urlopen(url, timeout=120))
h = d["hourly"]
days = collections.defaultdict(list)
for t, v in zip(h["time"], h["sea_surface_temperature"]):
    if v is not None:
        days[t[:10]].append(v)
daily = {k: sum(v) / len(v) for k, v in days.items() if len(v) >= 20}

by_month = collections.defaultdict(lambda: collections.defaultdict(list))  # mes -> año -> [valores]
for k, v in daily.items():
    by_month[int(k[5:7])][int(k[:4])].append(v)

months = []
for m in range(1, 13):
    years = {y: vals for y, vals in by_month[m].items() if len(vals) >= 25}  # solo meses casi completos
    allv = [x for vals in years.values() for x in vals]
    months.append({
        "m": m,
        "avg": round(statistics.mean(statistics.mean(v) for v in years.values()), 1),
        "min": round(min(allv), 1),
        "max": round(max(allv), 1),
        "p20": round(100 * sum(x >= 20 for x in allv) / len(allv)),
        "p22": round(100 * sum(x >= 22 for x in allv) / len(allv)),
        "years": {str(y): round(statistics.mean(v), 1) for y, v in sorted(years.items())},
    })
ys = sorted({int(y) for mo in months for y in mo["years"]})
out = {"from": min(daily), "to": max(daily), "years": [ys[0], ys[-1]], "lat": d["latitude"], "lon": d["longitude"], "months": months}
json.dump(out, open("lib/sea-climate.json", "w"), indent=1)
print(json.dumps({k: out[k] for k in ("from", "to", "years")}))
for mo in months:
    print(mo["m"], mo["avg"], mo["min"], mo["max"], mo["p20"], mo["p22"], mo["years"])
