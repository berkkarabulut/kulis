# Premium Silver, Premium Gold ve tek seferlik ürünleri App Store'da açar: ad, açıklama, 175 ülke fiyatı, inceleme notu ve görseli.
# appstore-ulke.yml çağırır (is=urunler). Tekrar çalıştırılabilir: var olanı yeniden açmaz, sadece eksiği tamamlar. Hiçbir şeyi incelemeye göndermez.
#   python urunler.py oku    -> sadece okur: hangi ürün var, istenen fiyata en yakın Apple fiyatı ne
#   python urunler.py kur    -> eksikleri açar
# Fiyatlar 2 Ocak 2027'de Berk'le kararlaştırıldı. Apple her rakamı kabul etmez, kendi listesindeki en yakın fiyat seçilir.
import hashlib, sys, time, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import magaza as M

ABO = {  # ürün: (ad, açıklama, dönem, sıra, {TR, EU, GB, US, diğer $})
    "kulis_gold_aylik": ("Premium Gold Aylık", "Arama, sınırsız sohbet ve seni beğenenler", "ONE_MONTH", 1, (159.90, 12.99, 10.99, 12.99, 6.49)),
    "kulis_gold_haftalik": ("Premium Gold Haftalık", "Arama, sınırsız sohbet ve seni beğenenler", "ONE_WEEK", 1, (59.90, 4.99, 4.49, 4.99, 2.49)),
    "kulis_silver_aylik": ("Premium Silver Aylık", "Sınırsız mesaj, fotoğraf ve ses kaydı", "ONE_MONTH", 2, (129.90, 9.99, 8.99, 9.99, 4.99)),
    "kulis_silver_haftalik": ("Premium Silver Haftalık", "Sınırsız mesaj, fotoğraf ve ses kaydı", "ONE_WEEK", 2, (49.90, 3.99, 3.49, 3.99, 1.99)),
}
TEK = {
    "kulis_astro_1": ("1 astrolog sorusu", "Kulis Astroloğu'na 1 soru", (49.90, 3.99, 3.49, 3.99, 1.99)),
    "kulis_astro_3": ("3 astrolog sorusu", "Kulis Astroloğu'na 3 soru", (119.90, 9.99, 8.99, 9.99, 4.99)),
    "kulis_one_cikar_1": ("1 öne çıkarma", "İtirafın 24 saat akışın en üstünde", (38.90, 2.99, 2.49, 2.99, 1.49)),
    "kulis_one_cikar_3": ("3 öne çıkarma", "3 itirafını 24 saat en üste taşı", (79.90, 6.99, 5.99, 6.99, 3.49)),
    "kulis_super_begeni_5": ("5 süper beğeni", "Beğendiğin kişiye özel bildirim gider", (79.90, 6.99, 5.99, 6.99, 3.49)),
}
AVRUPA = set("AUT BEL BGR HRV CYP CZE DNK EST FIN FRA DEU GRC HUN IRL ITA LVA LTU LUX MLT NLD POL PRT ROU SVK SVN ESP SWE NOR CHE ISL".split())
NOT = ("Premium is sold inside the app: open the app, tap the Premium button at the top of the feed. The review account sees the purchase screen even while the "
       "free opening period is on for other members. Purchases are verified on our server and unlock the features listed on the purchase screen.")
GRUP = "Kulis Premium"


def hepsi(yol):
    l = []
    while yol:
        r = M.api("GET", yol); l += r.get("data", []); yol = (r.get("links") or {}).get("next")
    return l


def yaz(ad, metot, yol, veri):
    for d in range(4):
        r = M.api(metot, yol, veri, sessiz=True)
        if "_hata" not in r: return r
        if r["_hata"] in (429, 500, 502, 503): time.sleep(8 * (d + 1)); continue
        break
    print(f"  OLMADI {ad}: {r['_hata']} {M.hata_ozeti(r)}"); M.EKSIK.append(ad); return None


def en_yakin(noktalar, hedef): return min(noktalar, key=lambda n: (abs(float(n["attributes"]["customerPrice"]) - hedef), float(n["attributes"]["customerPrice"])))


def ulke_id(n): return n["relationships"]["territory"]["data"]["id"]


# Beş fiyat grubunun ülke ülke fiyat noktası. nokta: fiyat listesi adresi (ülke süzgeçli), esit: bir fiyatın diğer ülkelerdeki karşılığı
def fiyatlar(nokta, esit, f):
    ana = {u: en_yakin(hepsi(nokta(u)), h) for u, h in (("TUR", f[0]), ("DEU", f[1]), ("GBR", f[2]), ("USA", f[3]))}
    dig = en_yakin(hepsi(nokta("USA")), f[4])
    av = {ulke_id(n): n for n in hepsi(esit(ana["DEU"]["id"]))}; dg = {ulke_id(n): n for n in hepsi(esit(dig["id"]))}
    s = {u: n for u, n in dg.items() if u not in AVRUPA}; s.update({u: n for u, n in av.items() if u in AVRUPA}); s.update(ana)
    o = {u: n["attributes"]["customerPrice"] for u, n in ana.items()}
    print(f"  fiyat: TR {o['TUR']} ₺ (istenen {f[0]}), Avrupa {o['DEU']} €, İngiltere {o['GBR']} £, Amerika {o['USA']} $, diğer {dig['attributes']['customerPrice']} $, {len(s)} ülke")
    return s


def gorsel(tur, iliski, tip, oid, dosya):
    v = M.api("GET", f"v1/{'subscriptions' if tip == 'subscriptions' else 'inAppPurchases'}/{oid}/appStoreReviewScreenshot" if tip == "subscriptions" else f"v2/inAppPurchases/{oid}/appStoreReviewScreenshot", sessiz=True)
    if v.get("data"):
        if v["data"]["attributes"].get("fileName") == dosya.name: return
        yaz("eski görsel", "DELETE", f"v1/{tur}/{v['data']['id']}", None)
    b = dosya.read_bytes()
    r = yaz("inceleme görseli", "POST", f"v1/{tur}", {"data": {"type": tur, "attributes": {"fileName": dosya.name, "fileSize": len(b)}, "relationships": {iliski: {"data": {"type": tip, "id": oid}}}}})
    if not r: return
    for o in r["data"]["attributes"]["uploadOperations"]:
        urllib.request.urlopen(urllib.request.Request(o["url"], method=o["method"], data=b[o["offset"]:o["offset"] + o["length"]], headers={h["name"]: h["value"] for h in o["requestHeaders"]}))
    yaz("görsel onayı", "PATCH", f"v1/{tur}/{r['data']['id']}", {"data": {"type": tur, "id": r["data"]["id"], "attributes": {"uploaded": True, "sourceFileChecksum": hashlib.md5(b).hexdigest()}}})


def main(kur):
    resim = M.KOK / "magaza/app-store/premium-ekrani.png"
    ulkeler = [u["id"] for u in hepsi("v1/territories?limit=200")]
    app = {"data": {"type": "apps", "id": M.APP_ID}}; tl = [{"type": "territories", "id": u} for u in ulkeler]
    grup = next((g for g in hepsi(f"v1/apps/{M.APP_ID}/subscriptionGroups?limit=50") if g["attributes"]["referenceName"] == GRUP), None)
    if not grup and kur:
        grup = (yaz("grup", "POST", "v1/subscriptionGroups", {"data": {"type": "subscriptionGroups", "attributes": {"referenceName": GRUP}, "relationships": {"app": app}}}) or {}).get("data")
        if not grup: return
    var = {}
    if grup:
        if kur and not hepsi(f"v1/subscriptionGroups/{grup['id']}/subscriptionGroupLocalizations"):
            yaz("grup adı", "POST", "v1/subscriptionGroupLocalizations", {"data": {"type": "subscriptionGroupLocalizations", "attributes": {"name": GRUP, "locale": "tr"}, "relationships": {"subscriptionGroup": {"data": {"type": "subscriptionGroups", "id": grup["id"]}}}}})
        var = {s["attributes"]["productId"]: s for s in hepsi(f"v1/subscriptionGroups/{grup['id']}/subscriptions?limit=50")}
    for pid, (ad, ac, donem, sira, f) in ABO.items():
        M.bolum(f"{pid}: {var[pid]['attributes']['state'] if pid in var else 'yok'}")
        s = var.get(pid)
        if not s:
            if not kur: continue
            s = (yaz(pid, "POST", "v1/subscriptions", {"data": {"type": "subscriptions", "attributes": {"name": ad, "productId": pid, "subscriptionPeriod": donem, "groupLevel": sira, "familySharable": False, "reviewNote": NOT}, "relationships": {"group": {"data": {"type": "subscriptionGroups", "id": grup["id"]}}}}}) or {}).get("data")
            if not s: continue
        ben = {"data": {"type": "subscriptions", "id": s["id"]}}
        if kur and not hepsi(f"v1/subscriptions/{s['id']}/subscriptionLocalizations"):
            yaz("ad", "POST", "v1/subscriptionLocalizations", {"data": {"type": "subscriptionLocalizations", "attributes": {"name": ad, "description": ac, "locale": "tr"}, "relationships": {"subscription": ben}}})
        if kur and "_hata" in M.api("GET", f"v1/subscriptions/{s['id']}/subscriptionAvailability", sessiz=True):
            yaz("satış ülkeleri", "POST", "v1/subscriptionAvailabilities", {"data": {"type": "subscriptionAvailabilities", "attributes": {"availableInNewTerritories": True}, "relationships": {"subscription": ben, "availableTerritories": {"data": tl}}}})
        ist = fiyatlar(lambda u: f"v1/subscriptions/{s['id']}/pricePoints?filter[territory]={u}&include=territory&limit=8000", lambda i: f"v1/subscriptionPricePoints/{i}/equalizations?include=territory&limit=8000", f)
        mev = {ulke_id(p) for p in hepsi(f"v1/subscriptions/{s['id']}/prices?include=territory&limit=200")}
        eksik = [(u, n) for u, n in ist.items() if u not in mev]; print(f"  fiyatı olan ülke {len(mev)}, eksik {len(eksik)}")
        if kur and eksik:
            def tek(x): return yaz(f"{pid} {x[0]} fiyatı", "POST", "v1/subscriptionPrices", {"data": {"type": "subscriptionPrices", "attributes": {"preserveCurrentPrice": False}, "relationships": {"subscription": ben, "territory": {"data": {"type": "territories", "id": x[0]}}, "subscriptionPricePoint": {"data": {"type": "subscriptionPricePoints", "id": x[1]["id"]}}}}})
            with ThreadPoolExecutor(4) as h: list(h.map(tek, eksik))
        if kur: gorsel("subscriptionAppStoreReviewScreenshots", "subscription", "subscriptions", s["id"], resim)
    tv = {p["attributes"]["productId"]: p for p in hepsi(f"v1/apps/{M.APP_ID}/inAppPurchasesV2?limit=200")}
    for pid, (ad, ac, f) in TEK.items():
        M.bolum(f"{pid}: {tv[pid]['attributes']['state'] if pid in tv else 'yok'}")
        p = tv.get(pid)
        if not p:
            if not kur: continue
            p = (yaz(pid, "POST", "v2/inAppPurchases", {"data": {"type": "inAppPurchases", "attributes": {"name": ad, "productId": pid, "inAppPurchaseType": "CONSUMABLE", "reviewNote": NOT}, "relationships": {"app": app}}}) or {}).get("data")
            if not p: continue
        ben = {"data": {"type": "inAppPurchases", "id": p["id"]}}
        if kur and not hepsi(f"v2/inAppPurchases/{p['id']}/inAppPurchaseLocalizations"):
            yaz("ad", "POST", "v1/inAppPurchaseLocalizations", {"data": {"type": "inAppPurchaseLocalizations", "attributes": {"name": ad, "description": ac, "locale": "tr"}, "relationships": {"inAppPurchaseV2": ben}}})
        if kur and "_hata" in M.api("GET", f"v2/inAppPurchases/{p['id']}/inAppPurchaseAvailability", sessiz=True):
            yaz("satış ülkeleri", "POST", "v1/inAppPurchaseAvailabilities", {"data": {"type": "inAppPurchaseAvailabilities", "attributes": {"availableInNewTerritories": True}, "relationships": {"inAppPurchase": ben, "availableTerritories": {"data": tl}}}})
        pv = bool((M.api("GET", f"v1/inAppPurchasePriceSchedules/{p['id']}/manualPrices?limit=5", sessiz=True) or {}).get("data"))
        ist = fiyatlar(lambda u: f"v2/inAppPurchases/{p['id']}/pricePoints?filter[territory]={u}&include=territory&limit=8000", lambda i: f"v1/inAppPurchasePricePoints/{i}/equalizations?include=territory&limit=8000", f)
        print("  fiyat planı", "var" if pv else "yok")
        if kur and not pv:
            l = list(ist.items())
            yaz(f"{pid} fiyatları", "POST", "v1/inAppPurchasePriceSchedules", {"data": {"type": "inAppPurchasePriceSchedules", "relationships": {"inAppPurchase": ben, "baseTerritory": {"data": {"type": "territories", "id": "TUR"}}, "manualPrices": {"data": [{"type": "inAppPurchasePrices", "id": "${" + u + "}"} for u, _ in l]}}},
                "included": [{"type": "inAppPurchasePrices", "id": "${" + u + "}", "attributes": {"startDate": None}, "relationships": {"inAppPurchaseV2": ben, "inAppPurchasePricePoint": {"data": {"type": "inAppPurchasePricePoints", "id": n["id"]}}}} for u, n in l]})
        if kur: gorsel("inAppPurchaseAppStoreReviewScreenshots", "inAppPurchaseV2", "inAppPurchases", p["id"], resim)
    if kur:  # yenileme, iptal ve iade haberleri sunucuya gelsin (functions/premium-odeme.js appleBildirim)
        u = "https://europe-west1-kulis-1647d.cloudfunctions.net/appleBildirim"
        yaz("haber adresi", "PATCH", f"v1/apps/{M.APP_ID}", {"data": {"type": "apps", "id": M.APP_ID, "attributes": {"subscriptionStatusUrl": u, "subscriptionStatusUrlVersion": "V2", "subscriptionStatusUrlForSandbox": u, "subscriptionStatusUrlVersionForSandbox": "V2"}}})
        M.bolum("Son durum")
        g2 = hepsi(f"v1/subscriptionGroups/{grup['id']}/subscriptions?limit=50") + hepsi(f"v1/apps/{M.APP_ID}/inAppPurchasesV2?limit=200")
        for x in g2: print(" ", x["attributes"]["productId"], x["attributes"]["state"])
    print("\nEksik kalanlar:", M.EKSIK[:20] or "yok"); sys.exit(1 if M.EKSIK else 0)


if __name__ == "__main__": main(len(sys.argv) > 1 and sys.argv[1] == "kur")
