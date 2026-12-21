# Kulis'i App Store'da bütün ülkelerde satışa açar (appstore-ulke.yml çağırır).
# 21 Aralık 2026: sabahki mağaza kurulumu sadece Türkiye'yi açmıştı; Berk bütün ülkeler istedi.
# Çin gibi ek belge isteyen ülkeler açılamazsa hata listesine yazılır, iş durmaz.
# Sürümü, açıklamayı ya da incelemeyi değiştirmez; sadece satış ülkelerine dokunur.
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from magaza import APP_ID, api, hata_ozeti  # noqa: E402


def hepsi(yol):
    sonuc = []
    while yol:
        r = api("GET", yol)
        sonuc += r.get("data", [])
        yol = r.get("links", {}).get("next")
    return sonuc


av = api("GET", f"apps/{APP_ID}/appAvailabilityV2?include=territoryAvailabilities")
av_id = av["data"]["id"]
print("Yeni ülkelere otomatik açılma:", av["data"]["attributes"].get("availableInNewTerritories"))
ta = hepsi(f"v2/appAvailabilities/{av_id}/territoryAvailabilities?limit=200&include=territory")
print("Toplam ülke:", len(ta), "| şu an açık:", sum(1 for x in ta if x["attributes"].get("available")))

hatalar = []
for x in ta:
    if x["attributes"].get("available"):
        continue
    ulke = (x.get("relationships", {}).get("territory", {}).get("data") or {}).get("id", x["id"])
    r = api("PATCH", f"territoryAvailabilities/{x['id']}",
            {"data": {"type": "territoryAvailabilities", "id": x["id"], "attributes": {"available": True}}}, sessiz=True)
    if "_hata" in r:
        hatalar.append((ulke, hata_ozeti(r)))

ta = hepsi(f"v2/appAvailabilities/{av_id}/territoryAvailabilities?limit=200&include=territory")
acik = [x for x in ta if x["attributes"].get("available")]
print("\nSONUÇ: açık ülke", len(acik), "/", len(ta))
durumlar = {}
for x in acik:
    d = x["attributes"].get("contentStatuses") or []
    for s in d:
        durumlar[s] = durumlar.get(s, 0) + 1
print("Açık ülkelerde içerik durumu:", durumlar)
if hatalar:
    print("Açılamayanlar:", len(hatalar))
    for u, h in hatalar[:40]:
        print(" -", u, ":", h[:300])
