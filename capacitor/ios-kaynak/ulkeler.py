# SADECE OKUR (dal: appstore-durum-oku). Hiçbir ülkeyi açmaz/kapatmaz.
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from magaza import APP_ID, api  # noqa: E402

def hepsi(yol):
    s = []
    while yol:
        r = api("GET", yol); s += r.get("data", []); yol = r.get("links", {}).get("next")
    return s

av = api("GET", f"apps/{APP_ID}/appAvailabilityV2")
ta = hepsi(f"v2/appAvailabilities/{av['data']['id']}/territoryAvailabilities?limit=200&include=territory")
print("OKU toplam", len(ta), "açık", sum(1 for x in ta if x["attributes"].get("available")))
g = {}
for x in ta:
    a = x["attributes"]; u = (x.get("relationships", {}).get("territory", {}).get("data") or {}).get("id", x["id"])
    g.setdefault((a.get("available"), tuple(a.get("contentStatuses") or [])), []).append(u)
for k, v in g.items():
    print("OKU", k, len(v), " ".join(sorted(v)))
