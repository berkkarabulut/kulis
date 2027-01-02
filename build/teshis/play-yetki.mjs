// Google Play bağlantısı: hangi servis hesabı ürünleri okuyabiliyor, hangi ürünler var. Sadece okur.
import { GoogleAuth } from "google-auth-library"; import { execSync } from "node:child_process";
const P = "com.kulistr.app", U = "https://androidpublisher.googleapis.com/androidpublisher/v3/applications/" + P;
const dene = async (ad, tok) => { for (const y of ["/subscriptions", "/oneTimeProducts", "/inappproducts"]) { const r = await fetch(U + y, { headers: { Authorization: "Bearer " + tok } }), t = await r.text(); console.log(ad, y, r.status, t.slice(0, 400).replace(/\s+/g, " ")); } };
const a = new GoogleAuth({ scopes: ["https://www.googleapis.com/auth/androidpublisher", "https://www.googleapis.com/auth/cloud-platform"] });
await dene("yayın hesabı", (await (await a.getClient()).getAccessToken()).token);
const sa = execSync("gcloud run services describe verifypurchase --region europe-west1 --project kulis-1647d --format='value(spec.template.spec.serviceAccountName)'").toString().trim(); console.log("sunucu hesabı:", sa);
try { const t = execSync(`gcloud auth print-access-token --impersonate-service-account=${sa} --scopes=https://www.googleapis.com/auth/androidpublisher 2>/dev/null`).toString().trim(); await dene("sunucu", t); } catch (e) { console.log("sunucu hesabının yerine geçilemedi"); }
