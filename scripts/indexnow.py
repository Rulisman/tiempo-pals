"""Avisa a Bing y a los demás buscadores de IndexNow de direcciones nuevas o cambiadas de meteopals.com.
Uso: python3 scripts/indexnow.py https://meteopals.com/es/... [más direcciones]
     python3 scripts/indexnow.py --file lista.txt   (una dirección por línea)
La clave está publicada en https://meteopals.com/75ccce942755c97d24d10253db751679.txt (public/75ccce942755c97d24d10253db751679.txt)."""
import json, sys, urllib.request

KEY = "75ccce942755c97d24d10253db751679"
HOST = "meteopals.com"

urls = sys.argv[1:]
if urls[:1] == ["--file"]:
    urls = [l.strip() for l in open(urls[1]) if l.strip()]
urls = [u for u in urls if u.startswith(f"https://{HOST}/")]
if not urls:
    sys.exit("No hay direcciones de https://meteopals.com/ que avisar.")
body = json.dumps({"host": HOST, "key": KEY, "keyLocation": f"https://{HOST}/{KEY}.txt", "urlList": urls}).encode()
req = urllib.request.Request("https://api.indexnow.org/indexnow", data=body, headers={"Content-Type": "application/json; charset=utf-8"})
try:
    with urllib.request.urlopen(req, timeout=60) as r:
        print(r.status, len(urls), "direcciones enviadas")
except urllib.error.HTTPError as e:
    print(e.code, e.read().decode()[:300])
