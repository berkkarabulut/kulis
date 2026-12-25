# App Store mağaza sayfasını App Store Connect API ile doldurur (appstore-magaza.yml çağırır).
# Metinler magaza/app-store/metinler.md'den (20 Aralık 2026) alındı; değişirse burada da güncelle.
#
#   python magaza.py doldur  -> uygulama bilgileri, açıklama, ekran görüntüleri, yaş anketi, fiyat/ülke,
#                               incelemeci bilgileri, son derlemeyi sürüme bağlar. Eksik kalanları listeler.
#   python magaza.py gonder  -> doldur + Apple incelemesine gönderir (SADECE GONDER=evet ise)
#
# Ortam: ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_P8, INCELEME_KOD_DOSYA (sabit inceleme kodu, ekrana yazılmaz),
#        INCELEME_HESAP, ILETISIM_TEL
import hashlib, json, os, re, sys, time, urllib.error, urllib.request
from pathlib import Path

import jwt

APP_ID = "6850059772"
BUNDLE = "com.kulistr.app"
SURUM = "1.1"  # Xcode ayarındaki MARKETING_VERSION ile aynı olmalı (xcode-ayar.rb)
DIL = "tr"
KOK = Path(__file__).resolve().parents[2]
KEY_ID = os.environ["ASC_KEY_ID"].strip()
ISSUER = os.environ["ASC_ISSUER_ID"].strip()


def _pem(metin):
    metin = metin.replace("\\n", "\n")
    g = re.sub(r"-*\s*(BEGIN|END)\s+PRIVATE\s+KEY\s*-*", " ", metin)
    g = re.sub(r"[^A-Za-z0-9+/=]", "", g)
    return "-----BEGIN PRIVATE KEY-----\n" + "\n".join(g[i:i + 64] for i in range(0, len(g), 64)) + "\n-----END PRIVATE KEY-----"


P8 = _pem(os.environ["ASC_KEY_P8"])
EKSIK = []


def token():
    now = int(time.time())
    return jwt.encode({"iss": ISSUER, "iat": now, "exp": now + 900, "aud": "appstoreconnect-v1"},
                      P8, algorithm="ES256", headers={"kid": KEY_ID, "typ": "JWT"})


def api(metot, yol, veri=None, sessiz=False):
    url = yol if yol.startswith("https://") else "https://api.appstoreconnect.apple.com/" + (yol if yol.startswith("v") else "v1/" + yol)
    r = urllib.request.Request(url, method=metot, data=json.dumps(veri).encode() if veri is not None else None,
                               headers={"Authorization": "Bearer " + token(), "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(r) as y:
            g = y.read()
            return json.loads(g) if g else {}
    except urllib.error.HTTPError as e:
        m = e.read().decode(errors="replace")
        if sessiz:
            return {"_hata": e.code, "_metin": m}
        print(f"HATA {e.code} {metot} {url}\n{m[:1500]}")
        raise SystemExit(1)


def hata_ozeti(r):
    try:
        return "; ".join(f"{x.get('title')}: {x.get('detail')}" for x in json.loads(r["_metin"]).get("errors", []))[:600]
    except Exception:
        return r.get("_metin", "")[:600]


# ---------------- Metinler (metinler.md) ----------------
md = (KOK / "magaza/app-store/metinler.md").read_text()


def bolum(baslik):
    m = re.search(r"^## " + re.escape(baslik) + r".*?\n(.*?)(?=^## )", md, re.S | re.M)
    return m.group(1).strip() if m else ""


ACIKLAMA = bolum("Açıklama")
TANITIM = bolum("Tanıtım metni")
ANAHTAR = bolum("Anahtar kelimeler")
YENILIK = bolum("Bu sürümdeki yenilikler")
assert YENILIK, "yenilikler metni okunamadı"
NOT = re.search(r"\*\*Notes.*?\*\*\s*\n(.*?)\n\*\*Contact", md, re.S).group(1).strip()
assert ACIKLAMA.startswith("Herkesin bir kulisi var") and len(ACIKLAMA) < 4000, "açıklama okunamadı"
assert len(TANITIM) <= 170 and len(ANAHTAR) <= 100, (len(TANITIM), len(ANAHTAR))


def uygulama_bilgisi():
    print("\n== Uygulama bilgisi ==")
    api("PATCH", f"apps/{APP_ID}", {"data": {"type": "apps", "id": APP_ID,
        "attributes": {"contentRightsDeclaration": "DOES_NOT_USE_THIRD_PARTY_CONTENT"}}})
    infos = api("GET", f"apps/{APP_ID}/appInfos")["data"]
    info = next((i for i in infos if i["attributes"].get("appStoreState") not in ("READY_FOR_SALE",)), infos[0])
    iid = info["id"]
    r = api("PATCH", f"appInfos/{iid}", {"data": {"type": "appInfos", "id": iid, "relationships": {
        "primaryCategory": {"data": {"type": "appCategories", "id": "SOCIAL_NETWORKING"}},
        "secondaryCategory": {"data": {"type": "appCategories", "id": "LIFESTYLE"}}}}}, sessiz=True)
    print("Kategori:", "Sosyal Ağ + Yaşam Tarzı" if "_hata" not in r else "HATA " + hata_ozeti(r))
    locs = api("GET", f"appInfos/{iid}/appInfoLocalizations")["data"]
    loc = next((l for l in locs if l["attributes"]["locale"].startswith(DIL)), None)
    at = {"name": "Kulis: İtiraf & Sohbet", "subtitle": "Anonim yaz, eşleş, arkadaş bul",
          "privacyPolicyUrl": "https://kulistr.com/gizlilik.html"}
    if loc:
        r = api("PATCH", f"appInfoLocalizations/{loc['id']}", {"data": {"type": "appInfoLocalizations", "id": loc["id"], "attributes": at}}, sessiz=True)
    else:
        r = api("POST", "appInfoLocalizations", {"data": {"type": "appInfoLocalizations", "attributes": dict(at, locale="tr"),
                "relationships": {"appInfo": {"data": {"type": "appInfos", "id": iid}}}}}, sessiz=True)
    print("Ad, alt başlık, gizlilik linki:", "tamam" if "_hata" not in r else "HATA " + hata_ozeti(r))
    return iid


def yas_anketi(iid):
    print("\n== Yaş anketi ==")
    d = api("GET", f"appInfos/{iid}/ageRatingDeclaration")["data"]
    mevcut = d["attributes"]
    print("Apple'ın alanları:", sorted(mevcut))
    hafif, yok = "INFREQUENT_OR_MILD", "NONE"
    istenen = {
        "alcoholTobaccoOrDrugUseOrReferences": hafif, "contests": yok, "gamblingSimulated": yok,
        "horrorOrFearThemes": yok, "matureOrSuggestiveThemes": hafif, "medicalOrTreatmentInformation": yok,
        "profanityOrCrudeHumor": hafif, "sexualContentGraphicAndNudity": yok, "sexualContentOrNudity": yok,
        "violenceCartoonOrFantasy": yok, "violenceRealistic": yok, "violenceRealisticProlongedGraphicOrSadistic": yok,
        "gunsOrOtherWeapons": yok, "gambling": False, "unrestrictedWebAccess": False, "lootBox": False,
        "messagingAndChat": True, "userGeneratedContent": True, "advertising": False,
        "parentalControls": False, "ageAssurance": False, "healthOrWellnessTopics": False,
        # Kulis: sosyal ağ (itiraf akışı, profiller), karşı cinsle eşleşme, konum paylaşımı yok
        "socialMedia": True, "socialMediaAgeRestricted": True, "datingAndRelationships": True, "sharedLocation": False,
        "ageRatingOverrideV2": "EIGHTEEN_PLUS",
    }
    at = {k: v for k, v in istenen.items() if k in mevcut}
    atlanan = [k for k in istenen if k not in mevcut]
    for _ in range(6):
        r = api("PATCH", f"ageRatingDeclarations/{d['id']}", {"data": {"type": "ageRatingDeclarations", "id": d["id"], "attributes": at}}, sessiz=True)
        if "_hata" not in r:
            break
        # Apple'ın kabul etmediği alanı çıkarıp yeniden dene
        m = re.search(r"'(\w+)'", hata_ozeti(r)) or re.search(r"/data/attributes/(\w+)", r["_metin"])
        if m and m.group(1) in at:
            print("  kabul edilmeyen alan çıkarıldı:", m.group(1), "-", hata_ozeti(r)[:200])
            atlanan.append(m.group(1)); at.pop(m.group(1))
            continue
        print("Yaş anketi HATA:", hata_ozeti(r)); EKSIK.append("yaş anketi"); return
    print("Yaş anketi: tamam", "(alanda olmayanlar: " + ", ".join(atlanan) + ")" if atlanan else "")
    son = api("GET", f"appInfos/{iid}/ageRatingDeclaration")["data"]["attributes"]
    bos = [k for k, v in son.items() if v is None and k not in ("kidsAgeBand", "ageRatingOverride", "koreaAgeRatingOverride")]
    if bos:
        print("  hâlâ boş alanlar:", bos)


def surum():
    print(f"\n== Sürüm {SURUM} ==")
    vs = api("GET", f"apps/{APP_ID}/appStoreVersions?filter[platform]=IOS&limit=10")["data"]
    v = next((x for x in vs if x["attributes"]["appStoreState"] in ("PREPARE_FOR_SUBMISSION", "DEVELOPER_REJECTED", "REJECTED", "METADATA_REJECTED")), None)
    print("Sürümler:", [(x["attributes"]["versionString"], x["attributes"]["appStoreState"]) for x in vs])
    if not v:
        bekleyen = [x for x in vs if x["attributes"]["versionString"] == SURUM]
        if bekleyen:
            print(f"{SURUM} zaten Apple'da:", bekleyen[0]["attributes"]["appStoreState"]); raise SystemExit(0)
        r = api("POST", "appStoreVersions", {"data": {"type": "appStoreVersions", "attributes": {"platform": "IOS", "versionString": SURUM},
                "relationships": {"app": {"data": {"type": "apps", "id": APP_ID}}}}}, sessiz=True)
        if "_hata" in r:
            print("Yeni sürüm açılamadı:", hata_ozeti(r)); raise SystemExit(1)
        v = r["data"]; print("Yeni sürüm açıldı:", SURUM)
    elif v["attributes"]["versionString"] != SURUM:
        api("PATCH", f"appStoreVersions/{v['id']}", {"data": {"type": "appStoreVersions", "id": v["id"], "attributes": {"versionString": SURUM}}})
    vid = v["id"]
    print("Sürüm:", v["attributes"]["versionString"], v["attributes"]["appStoreState"])
    api("PATCH", f"appStoreVersions/{vid}", {"data": {"type": "appStoreVersions", "id": vid,
        "attributes": {"copyright": "2026 KulisTR", "releaseType": "AFTER_APPROVAL"}}})
    locs = api("GET", f"appStoreVersions/{vid}/appStoreVersionLocalizations")["data"]
    loc = next((l for l in locs if l["attributes"]["locale"].startswith(DIL)), None)
    at = {"description": ACIKLAMA, "keywords": ANAHTAR, "promotionalText": TANITIM,
          "supportUrl": "https://kulistr.com/", "marketingUrl": "https://kulistr.com/"}
    if len(vs) > 1 or SURUM != "1.0":  # ilk sürümde Apple bu alanı kabul etmiyor
        at["whatsNew"] = YENILIK
    if loc:
        r = api("PATCH", f"appStoreVersionLocalizations/{loc['id']}", {"data": {"type": "appStoreVersionLocalizations", "id": loc["id"], "attributes": at}}, sessiz=True)
        lid = loc["id"]
    else:
        r = api("POST", "appStoreVersionLocalizations", {"data": {"type": "appStoreVersionLocalizations", "attributes": dict(at, locale="tr"),
                "relationships": {"appStoreVersion": {"data": {"type": "appStoreVersions", "id": vid}}}}}, sessiz=True)
        lid = r.get("data", {}).get("id")
    print("Açıklama, tanıtım, anahtar kelimeler, linkler:", "tamam" if "_hata" not in r else "HATA " + hata_ozeti(r))
    if "_hata" in r:
        EKSIK.append("açıklama")
    return vid, lid


def ekran_goruntuleri(lid):
    ekran_seti(lid, "APP_IPHONE_67", "appstore-*.png")
    ekran_seti(lid, "APP_IPAD_PRO_3GEN_129", "ipad-*.png")


def ekran_seti(lid, tur, kalip):
    print(f"\n== Ekran görüntüleri ({tur}) ==")
    dosyalar = sorted((KOK / "magaza/app-store").glob(kalip))
    assert dosyalar, kalip
    sets = api("GET", f"appStoreVersionLocalizations/{lid}/appScreenshotSets")["data"]
    s = next((x for x in sets if x["attributes"]["screenshotDisplayType"] == tur), None)
    if not s:
        s = api("POST", "appScreenshotSets", {"data": {"type": "appScreenshotSets", "attributes": {"screenshotDisplayType": tur},
                "relationships": {"appStoreVersionLocalization": {"data": {"type": "appStoreVersionLocalizations", "id": lid}}}}})["data"]
    var = api("GET", f"appScreenshotSets/{s['id']}/appScreenshots?limit=20")["data"]
    tamam = {x["attributes"]["fileName"] for x in var if (x["attributes"].get("assetDeliveryState") or {}).get("state") in ("COMPLETE", "UPLOAD_COMPLETE")}
    for x in var:  # yarım kalmış yüklemeleri sil
        if x["attributes"]["fileName"] not in tamam:
            api("DELETE", f"appScreenshots/{x['id']}", sessiz=True)
    for f in dosyalar:
        if f.name in tamam:
            print(" ", f.name, "zaten var"); continue
        b = f.read_bytes()
        sc = api("POST", "appScreenshots", {"data": {"type": "appScreenshots", "attributes": {"fileName": f.name, "fileSize": len(b)},
                 "relationships": {"appScreenshotSet": {"data": {"type": "appScreenshotSets", "id": s["id"]}}}}})["data"]
        for op in sc["attributes"]["uploadOperations"]:
            parca = b[op["offset"]:op["offset"] + op["length"]]
            h = {x["name"]: x["value"] for x in op.get("requestHeaders", [])}
            urllib.request.urlopen(urllib.request.Request(op["url"], data=parca, method=op["method"], headers=h)).read()
        api("PATCH", f"appScreenshots/{sc['id']}", {"data": {"type": "appScreenshots", "id": sc["id"],
            "attributes": {"uploaded": True, "sourceFileChecksum": hashlib.md5(b).hexdigest()}}})
        print(" ", f.name, "yüklendi")
    for _ in range(20):
        var = api("GET", f"appScreenshotSets/{s['id']}/appScreenshots?limit=20")["data"]
        durum = [(x["attributes"]["fileName"], (x["attributes"].get("assetDeliveryState") or {}).get("state")) for x in var]
        if all(d == "COMPLETE" for _, d in durum):
            break
        time.sleep(6)
    print("Durum:", durum)
    hatali = [x for x in var if (x["attributes"].get("assetDeliveryState") or {}).get("state") == "FAILED"]
    if hatali:
        print("Hatalı görsel:", [(x["attributes"]["fileName"], x["attributes"]["assetDeliveryState"].get("errors")) for x in hatali])
        EKSIK.append("ekran görüntüleri")


def fiyat_ulke():
    print("\n== Fiyat ve ülke ==")
    var = api("GET", f"apps/{APP_ID}/appPriceSchedule", sessiz=True)
    fiyatlar = []
    if "_hata" not in var and var.get("data"):
        mp = api("GET", f"appPriceSchedules/{var['data']['id']}/manualPrices?limit=5", sessiz=True)
        fiyatlar = mp.get("data", []) if "_hata" not in mp else []
    print("Mevcut fiyat kaydı:", len(fiyatlar))
    if not fiyatlar:
        pp = api("GET", f"apps/{APP_ID}/appPricePoints?filter[territory]=TUR&limit=200")["data"]
        bedava = next(p for p in pp if float(p["attributes"]["customerPrice"]) == 0)
        r = api("POST", "appPriceSchedules", {
            "data": {"type": "appPriceSchedules", "relationships": {
                "app": {"data": {"type": "apps", "id": APP_ID}},
                "baseTerritory": {"data": {"type": "territories", "id": "TUR"}},
                "manualPrices": {"data": [{"type": "appPrices", "id": "${fiyat}"}]}}},
            "included": [{"type": "appPrices", "id": "${fiyat}", "attributes": {"startDate": None},
                          "relationships": {"appPricePoint": {"data": {"type": "appPricePoints", "id": bedava["id"]}}}}]}, sessiz=True)
        print("Fiyat (ücretsiz):", "tamam" if "_hata" not in r else "HATA " + hata_ozeti(r))
        if "_hata" in r:
            EKSIK.append("fiyat")
    else:
        fp = api("GET", f"appPriceSchedules/{var['data']['id']}/manualPrices?include=appPricePoint&limit=5", sessiz=True)
        fiyat = [x["attributes"].get("customerPrice") for x in fp.get("included", [])] if "_hata" not in fp else "?"
        print("Fiyat zaten ayarlı:", fiyat)
    av = api("GET", f"apps/{APP_ID}/appAvailabilityV2", sessiz=True)
    if "_hata" in av or not av.get("data"):
        # Apple bütün ülkelerin listede olmasını istiyor: Türkiye açık, diğerleri kapalı
        ulkeler = [t["id"] for t in api("GET", "territories?limit=200")["data"]]
        print("Ülke sayısı:", len(ulkeler))
        ta = [{"type": "territoryAvailabilities", "id": "${t" + u + "}"} for u in ulkeler]
        inc = [{"type": "territoryAvailabilities", "id": "${t" + u + "}", "attributes": {"available": u == "TUR"},
                "relationships": {"territory": {"data": {"type": "territories", "id": u}}}} for u in ulkeler]
        inc += [{"type": "territories", "id": u} for u in ulkeler]
        r = api("POST", "v2/appAvailabilities", {
            "data": {"type": "appAvailabilities", "attributes": {"availableInNewTerritories": False}, "relationships": {
                "app": {"data": {"type": "apps", "id": APP_ID}},
                "territoryAvailabilities": {"data": ta}}},
            "included": inc}, sessiz=True)
        if "_hata" in r and "included" in r["_metin"]:
            # territories'i included'a koymayı kabul etmezse onsuz dene
            r = api("POST", "v2/appAvailabilities", {
                "data": {"type": "appAvailabilities", "attributes": {"availableInNewTerritories": False}, "relationships": {
                    "app": {"data": {"type": "apps", "id": APP_ID}},
                    "territoryAvailabilities": {"data": ta}}},
                "included": [x for x in inc if x["type"] == "territoryAvailabilities"]}, sessiz=True)
        print("Satış ülkesi (sadece Türkiye):", "tamam" if "_hata" not in r else "HATA " + hata_ozeti(r))
        if "_hata" in r:
            EKSIK.append("satış ülkesi")
    else:
        acik = api("GET", f"apps/{APP_ID}/appAvailabilityV2/territoryAvailabilities?limit=200", sessiz=True)
        if "_hata" not in acik:
            print("Satış ülkeleri zaten ayarlı, açık olan:", len([x for x in acik["data"] if x["attributes"].get("available")]))
        else:
            print("Satış ülkeleri zaten ayarlı")


def inceleme_bilgisi(vid):
    print("\n== İncelemeci bilgileri ==")
    kod_dosya = os.environ.get("INCELEME_KOD_DOSYA", "")
    kod = Path(kod_dosya).read_text().strip() if kod_dosya and Path(kod_dosya).exists() else ""
    tel = re.sub(r"[^\d+]", "", os.environ.get("ILETISIM_TEL", ""))
    if tel.startswith("0"):
        tel = "+90" + tel[1:]
    if tel and not tel.startswith("+"):
        tel = "+" + tel
    at = {"contactFirstName": "Mehmet Berk", "contactLastName": "Karabulut", "contactEmail": "info@kulistr.com",
          "demoAccountRequired": True, "notes": NOT}
    if tel:
        at["contactPhone"] = tel
    else:
        EKSIK.append("iletişim telefonu")
    if kod:
        at["demoAccountName"] = os.environ.get("INCELEME_HESAP", "")
        at["demoAccountPassword"] = kod
    else:
        EKSIK.append("inceleme hesabı kodu")
    r = api("GET", f"appStoreVersions/{vid}/appStoreReviewDetail", sessiz=True)
    if "_hata" not in r and r.get("data"):
        r = api("PATCH", f"appStoreReviewDetails/{r['data']['id']}", {"data": {"type": "appStoreReviewDetails", "id": r["data"]["id"], "attributes": at}}, sessiz=True)
    else:
        r = api("POST", "appStoreReviewDetails", {"data": {"type": "appStoreReviewDetails", "attributes": at,
                "relationships": {"appStoreVersion": {"data": {"type": "appStoreVersions", "id": vid}}}}}, sessiz=True)
    print("İncelemeci bilgileri:", "tamam" if "_hata" not in r else "HATA " + hata_ozeti(r),
          "| hesap:", at.get("demoAccountName", "-"), "| kod:", "var" if kod else "YOK", "| telefon:", "var" if tel else "YOK")


def derleme_bagla(vid):
    print("\n== Derleme ==")
    # sadece bu sürümün derlemesi bağlanır (1.0'ınki değil); Apple işlemesi 10-30 dk sürebilir
    for i in range(1 if os.environ.get("GONDER") != "evet" else 40):
        bs = api("GET", f"builds?filter[app]={APP_ID}&filter[preReleaseVersion.version]={SURUM}&sort=-uploadedDate&limit=5")["data"]
        print("Derlemeler:", [(x["attributes"]["version"], x["attributes"]["processingState"]) for x in bs], flush=True)
        hazir = [x for x in bs if x["attributes"]["processingState"] == "VALID"]
        if hazir and bs[0]["id"] == hazir[0]["id"]:
            break
        time.sleep(45 if i < 39 and os.environ.get("GONDER") == "evet" else 0)
    if not hazir:
        print(f"{SURUM} için işlenmiş derleme yok"); EKSIK.append("derleme"); return
    b = hazir[0]
    api("PATCH", f"appStoreVersions/{vid}/relationships/build", {"data": {"type": "builds", "id": b["id"]}})
    print("Sürüme bağlanan derleme:", b["attributes"]["version"], "| şifreleme beyanı:", b["attributes"].get("usesNonExemptEncryption"))


def gonder(vid):
    print("\n== Apple incelemesine gönder ==")
    if os.environ.get("GONDER") != "evet":
        print("GONDER=evet değil, gönderilmedi"); return
    if EKSIK:
        print("Eksik var, gönderilmedi:", EKSIK); raise SystemExit(1)
    acik = api("GET", f"reviewSubmissions?filter[app]={APP_ID}&filter[platform]=IOS&filter[state]=READY_FOR_REVIEW,WAITING_FOR_REVIEW,IN_REVIEW", sessiz=True)
    if "_hata" not in acik and acik.get("data") and acik["data"][0]["attributes"]["state"] != "READY_FOR_REVIEW":
        print("Zaten incelemede:", acik["data"][0]["attributes"]["state"]); return
    if "_hata" not in acik and acik.get("data"):
        sid = acik["data"][0]["id"]
    else:
        sid = api("POST", "reviewSubmissions", {"data": {"type": "reviewSubmissions", "attributes": {"platform": "IOS"},
                  "relationships": {"app": {"data": {"type": "apps", "id": APP_ID}}}}})["data"]["id"]
    r = api("POST", "reviewSubmissionItems", {"data": {"type": "reviewSubmissionItems", "relationships": {
        "reviewSubmission": {"data": {"type": "reviewSubmissions", "id": sid}},
        "appStoreVersion": {"data": {"type": "appStoreVersions", "id": vid}}}}}, sessiz=True)
    if "_hata" in r and "already" not in r["_metin"].lower():
        print("Sürüm eklenemedi:", hata_ozeti(r))
        try:
            for x in json.loads(r["_metin"]).get("errors", []):
                for k, v in ((x.get("meta") or {}).get("associatedErrors") or {}).items():
                    for y in v:
                        print("  EKSİK ALAN:", k.split("/")[-2:] , "-", y.get("code"), "-", y.get("detail"))
        except Exception:
            print(r["_metin"][:3000])
        raise SystemExit(1)
    r = api("PATCH", f"reviewSubmissions/{sid}", {"data": {"type": "reviewSubmissions", "id": sid, "attributes": {"submitted": True}}}, sessiz=True)
    if "_hata" in r:
        print("GÖNDERİLEMEDİ:", hata_ozeti(r)); raise SystemExit(1)
    print("APPLE İNCELEMESİNE GÖNDERİLDİ:", r["data"]["attributes"].get("state"))


if __name__ == "__main__":
    vid, lid = surum()  # önce sürüm: yeni sürüm açılınca Apple düzenlenebilir uygulama bilgisini de açıyor
    iid = uygulama_bilgisi()
    yas_anketi(iid)
    if lid:
        ekran_goruntuleri(lid)
    fiyat_ulke()
    inceleme_bilgisi(vid)
    derleme_bagla(vid)
    print("\nEKSİK:", EKSIK or "yok")
    print("Elle yapılacak (API'si yok): App Privacy (Uygulama Gizliliği) formu")
    if len(sys.argv) > 1 and sys.argv[1] == "gonder":
        gonder(vid)
    with open(os.environ.get("GITHUB_STEP_SUMMARY", "/dev/null"), "a") as f:
        f.write(f"### App Store mağaza sayfası\nEksik: {', '.join(EKSIK) or 'yok'}\n")
