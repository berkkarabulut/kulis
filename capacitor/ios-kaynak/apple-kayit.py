# Apple tarafı (capacitor-ios.yml çağırır). App Store Connect API anahtarıyla çalışır, Mac'te elle bir şey gerekmez.
#
#   python apple-kayit.py hazirla   -> Kulis'i Apple'a kaydeder (com.kulistr.app + yetkiler), bu derleme için
#                                      geçici dağıtım sertifikası ve App Store profili açar, anahtarlığa koyar
#   python apple-kayit.py temizle   -> bu derlemenin sertifikasını iptal eder, profilini siler
#
# Sertifika her derlemede yeniden açılıp sonunda iptal edilir: gizli anahtarı bir yerde saklamak gerekmez.
# İptal, TestFlight'taki ve mağazadaki sürümleri etkilemez (Apple onları kendi imzasıyla dağıtır).
#
# Ortam: ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_P8 (anahtar metni), RUN_NO, GITHUB_OUTPUT
import base64, json, os, subprocess, sys, time, urllib.error, urllib.request
from pathlib import Path

import jwt  # pyjwt
from cryptography import x509
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import rsa
from cryptography.hazmat.primitives.serialization import pkcs12
from cryptography.x509.oid import NameOID

BUNDLE = "com.kulistr.app"
KEY_ID = os.environ["ASC_KEY_ID"].strip()
ISSUER = os.environ["ASC_ISSUER_ID"].strip()
def _pem_duzelt(metin):
    # Telefondan kopyalanınca baştaki tire eksik kalabiliyor ya da satırlar bozulabiliyor:
    # BEGIN/END arasındaki base64'ü alıp düzgün PEM'i yeniden kur.
    import re
    metin = metin.replace("\\n", "\n")
    govde = re.sub(r"-*\s*(BEGIN|END)\s+PRIVATE\s+KEY\s*-*", " ", metin)
    govde = re.sub(r"[^A-Za-z0-9+/=]", "", govde)
    satirlar = [govde[i:i + 64] for i in range(0, len(govde), 64)]
    return "-----BEGIN PRIVATE KEY-----\n" + "\n".join(satirlar) + "\n-----END PRIVATE KEY-----"


P8 = _pem_duzelt(os.environ["ASC_KEY_P8"])
RUN = os.environ.get("RUN_NO", "0")
DURUM = Path("/tmp/apple-durum.json")
KEYCHAIN = "/tmp/kulis-imza.keychain-db"
KC_SIFRE = "kulis-ci"


def token():
    now = int(time.time())
    return jwt.encode({"iss": ISSUER, "iat": now, "exp": now + 900, "aud": "appstoreconnect-v1"},
                      P8, algorithm="ES256", headers={"kid": KEY_ID, "typ": "JWT"})


def api(metot, yol, veri=None, sessiz=False):
    r = urllib.request.Request("https://api.appstoreconnect.apple.com/v1/" + yol, method=metot,
                               data=json.dumps(veri).encode() if veri is not None else None,
                               headers={"Authorization": "Bearer " + token(), "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(r) as y:
            govde = y.read()
            return json.loads(govde) if govde else {}
    except urllib.error.HTTPError as e:
        metin = e.read().decode(errors="replace")
        if sessiz:
            return {"_hata": e.code, "_metin": metin}
        print(f"Apple API hatası {e.code} ({metot} {yol}):\n{metin}")
        if e.code == 401:
            print("→ Anahtar geçersiz: ASC_KEY_P8, Key ID ya da Issuer ID yanlış olabilir.")
        if e.code == 403:
            print("→ Anahtarın yetkisi yetmiyor: App Store Connect'te anahtar Access = Admin olmalı.")
        sys.exit(1)


def cikti(ad, deger):
    print(f"{ad}={deger}")
    if os.environ.get("GITHUB_OUTPUT"):
        with open(os.environ["GITHUB_OUTPUT"], "a") as f:
            f.write(f"{ad}={deger}\n")


def bundle_kaydet():
    l = api("GET", f"bundleIds?filter[identifier]={BUNDLE}&limit=5")["data"]
    b = next((x for x in l if x["attributes"]["identifier"] == BUNDLE), None)
    if not b:
        print("com.kulistr.app Apple'da kayıtlı değil, kaydediliyor")
        b = api("POST", "bundleIds", {"data": {"type": "bundleIds", "attributes": {
            "identifier": BUNDLE, "name": "Kulis", "platform": "IOS"}}})["data"]
    print("Bundle ID:", b["id"])
    var = {c["attributes"]["capabilityType"] for c in api("GET", f"bundleIds/{b['id']}/bundleIdCapabilities")["data"]}
    istenen = {
        "PUSH_NOTIFICATIONS": None,
        "ASSOCIATED_DOMAINS": None,
        "APPLE_ID_AUTH": [{"key": "APPLE_ID_AUTH_APP_CONSENT", "options": [{"key": "PRIMARY_APP_CONSENT"}]}],
    }
    for tip, ayar in istenen.items():
        if tip in var:
            continue
        at = {"capabilityType": tip}
        if ayar:
            at["settings"] = ayar
        r = api("POST", "bundleIdCapabilities", {"data": {"type": "bundleIdCapabilities", "attributes": at,
                "relationships": {"bundleId": {"data": {"type": "bundleIds", "id": b["id"]}}}}}, sessiz=True)
        print(f"Yetki {tip}:", "açıldı" if "_hata" not in r else f"HATA {r['_hata']} {r['_metin'][:300]}")
    return b["id"]


def uygulama_var_mi():
    l = api("GET", f"apps?filter[bundleId]={BUNDLE}&limit=5")["data"]
    if l:
        print("App Store Connect'te uygulama kaydı var:", l[0]["attributes"]["name"], l[0]["id"])
        return True
    print("UYARI: App Store Connect'te com.kulistr.app için uygulama kaydı YOK. "
          "Berk'in Apps → + → New App ile açması gerekiyor; o zamana kadar TestFlight'a yükleme yapılmaz.")
    return False


def sertifika_ac():
    anahtar = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    csr = (x509.CertificateSigningRequestBuilder()
           .subject_name(x509.Name([x509.NameAttribute(NameOID.COMMON_NAME, f"Kulis CI {RUN}")]))
           .sign(anahtar, hashes.SHA256()))
    csr_b64 = base64.b64encode(csr.public_bytes(serialization.Encoding.DER)).decode()
    istek = {"data": {"type": "certificates", "attributes": {"certificateType": "DISTRIBUTION", "csrContent": csr_b64}}}
    r = api("POST", "certificates", istek, sessiz=True)
    if "_hata" in r:
        # Sınır doluysa önceki derleme temizlenememiş demektir. Kulis'i sadece bu iş akışı imzaladığı için
        # (Berk'in Mac'i yok, elle açılmış sertifika yok) eski dağıtım sertifikaları iptal edilip yenisi açılır.
        print("Sertifika açılamadı:", r["_hata"], r["_metin"][:400])
        eski = api("GET", "certificates?filter[certificateType]=DISTRIBUTION&limit=50")["data"]
        if not eski:
            sys.exit(1)
        for c in eski:
            print("Eski dağıtım sertifikası iptal:", c["id"], c["attributes"].get("name"))
            api("DELETE", f"certificates/{c['id']}", sessiz=True)
        r = api("POST", "certificates", istek)
    c = r["data"]
    print("Geçici dağıtım sertifikası:", c["id"], c["attributes"].get("displayName"))
    sert = x509.load_der_x509_certificate(base64.b64decode(c["attributes"]["certificateContent"]))
    # macOS anahtarlığı eski tip p12 şifrelemesini istiyor (3DES + SHA1)
    sifre = (serialization.PrivateFormat.PKCS12.encryption_builder()
             .kdf_rounds(2048).key_cert_algorithm(pkcs12.PBES.PBESv1SHA1And3KeyTripleDESCBC)
             .hmac_hash(hashes.SHA1()).build(KC_SIFRE.encode()))
    p12 = pkcs12.serialize_key_and_certificates(b"kulis", anahtar, sert, None, sifre)
    Path("/tmp/kulis.p12").write_bytes(p12)
    return c["id"]


def anahtarlik():
    sh = lambda *a: subprocess.run(a, check=True)
    subprocess.run(["security", "delete-keychain", KEYCHAIN], capture_output=True)
    sh("security", "create-keychain", "-p", KC_SIFRE, KEYCHAIN)
    sh("security", "set-keychain-settings", "-lut", "21600", KEYCHAIN)
    sh("security", "unlock-keychain", "-p", KC_SIFRE, KEYCHAIN)
    sh("security", "import", "/tmp/kulis.p12", "-k", KEYCHAIN, "-P", KC_SIFRE, "-T", "/usr/bin/codesign", "-T", "/usr/bin/security")
    sh("security", "set-key-partition-list", "-S", "apple-tool:,apple:,codesign:", "-s", "-k", KC_SIFRE, KEYCHAIN)
    mevcut = subprocess.run(["security", "list-keychains", "-d", "user"], capture_output=True, text=True).stdout
    liste = [x.strip().strip('"') for x in mevcut.split() if x.strip()]
    sh("security", "list-keychains", "-d", "user", "-s", KEYCHAIN, *[x for x in liste if x != KEYCHAIN])
    kimlik = subprocess.run(["security", "find-identity", "-v", "-p", "codesigning", KEYCHAIN], capture_output=True, text=True).stdout
    print(kimlik)
    if "Apple Distribution" not in kimlik and "iPhone Distribution" not in kimlik:
        print("İmza kimliği anahtarlıkta görünmüyor")
        sys.exit(1)


def profil_ac(bundle_id, sert_id):
    ad = f"Kulis CI {RUN}"
    p = api("POST", "profiles", {"data": {"type": "profiles", "attributes": {"name": ad, "profileType": "IOS_APP_STORE"},
            "relationships": {"bundleId": {"data": {"type": "bundleIds", "id": bundle_id}},
                              "certificates": {"data": [{"type": "certificates", "id": sert_id}]}}}})["data"]
    uuid = p["attributes"]["uuid"]
    klasor = Path.home() / "Library/MobileDevice/Provisioning Profiles"
    klasor.mkdir(parents=True, exist_ok=True)
    (klasor / f"{uuid}.mobileprovision").write_bytes(base64.b64decode(p["attributes"]["profileContent"]))
    # Xcode 16 profilleri burada da arıyor
    k2 = Path.home() / "Library/Developer/Xcode/UserData/Provisioning Profiles"
    k2.mkdir(parents=True, exist_ok=True)
    (k2 / f"{uuid}.mobileprovision").write_bytes(base64.b64decode(p["attributes"]["profileContent"]))
    print("App Store profili:", ad, uuid)
    import plistlib
    icerik = subprocess.run(["security", "cms", "-D", "-i", str(klasor / f"{uuid}.mobileprovision")],
                            capture_output=True, check=True).stdout
    takim = plistlib.loads(icerik)["TeamIdentifier"][0]
    print("Team ID:", takim)
    return p["id"], ad, uuid, takim


def hazirla():
    # altool yükleme için anahtarı bildiği yere koy
    pk = Path.home() / "private_keys"
    pk.mkdir(exist_ok=True)
    (pk / f"AuthKey_{KEY_ID}.p8").write_text(P8 + "\n")
    bid = bundle_kaydet()
    cikti("uygulama", "var" if uygulama_var_mi() else "yok")
    sid = sertifika_ac()
    DURUM.write_text(json.dumps({"sertifika": sid}))
    anahtarlik()
    pid, ad, uuid, takim = profil_ac(bid, sid)
    DURUM.write_text(json.dumps({"sertifika": sid, "profil": pid}))
    cikti("team_id", takim)
    cikti("profil_adi", ad)
    cikti("profil_uuid", uuid)


def temizle():
    if not DURUM.exists():
        print("Temizlenecek bir şey yok")
        return
    d = json.loads(DURUM.read_text())
    if d.get("profil"):
        r = api("DELETE", f"profiles/{d['profil']}", sessiz=True)
        print("Profil silindi" if "_hata" not in r else f"Profil silinemedi: {r}")
    if d.get("sertifika"):
        r = api("DELETE", f"certificates/{d['sertifika']}", sessiz=True)
        print("Geçici sertifika iptal edildi" if "_hata" not in r else f"Sertifika iptal edilemedi: {r}")
    subprocess.run(["security", "delete-keychain", KEYCHAIN], capture_output=True)


if __name__ == "__main__":
    {"hazirla": hazirla, "temizle": temizle}[sys.argv[1]]()
