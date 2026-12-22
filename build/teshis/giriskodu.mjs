// "Başka cihazda giriş kodu" teşhisi: işlev ayakta mı, dışarıdan çağrılabiliyor mu, son günlerde ne hata vermiş. Sadece okur, kod üretmez, kişisel bilgi yazmaz.
import { execSync } from "node:child_process";
const cal = c => { try { return execSync(c, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], maxBuffer: 5e7 }) } catch (e) { return "HATA " + String(e.stderr || e.message).slice(0, 500) } };
for (const n of ["girisKoduAl", "girisKoduKullan", "epostaKoduGir"]) {
  const u = `https://europe-west1-kulis-1647d.cloudfunctions.net/${n}`;
  for (const k of ["12"]) {
    const r = await fetch(u, { method: "POST", headers: { "Content-Type": "application/json", Origin: "https://kulistr.com" }, body: JSON.stringify({ data: { kod: k } }) }).catch(e => ({ status: "ağ " + e.message, text: async () => "", headers: new Map() }));
    console.log("==", n, r.status, (await r.text()).slice(0, 200), "cors:", r.headers.get("access-control-allow-origin"));
  }
  const o = await fetch(u, { method: "OPTIONS", headers: { Origin: "https://kulistr.com", "Access-Control-Request-Method": "POST", "Access-Control-Request-Headers": "content-type,authorization,x-firebase-appcheck" } }).catch(() => null);
  console.log("   önizin:", o && o.status, o && o.headers.get("access-control-allow-headers"));
  const s = n.toLowerCase();
  console.log("   servis:", cal(`gcloud run services describe ${s} --region europe-west1 --project kulis-1647d --format='value(spec.template.spec.serviceAccountName,status.latestReadyRevisionName,status.conditions[0].status,metadata.annotations)'`).slice(0, 500));
  console.log("   izin:", cal(`gcloud run services get-iam-policy ${s} --region europe-west1 --project kulis-1647d --format=json`).replace(/\s+/g, " ").slice(0, 300));
  console.log("   son kayıtlar:\n" + cal(`gcloud logging read 'resource.type="cloud_run_revision" AND resource.labels.service_name="${s}" AND timestamp>="2026-12-18T00:00:00Z" AND (severity>=WARNING OR httpRequest.requestMethod="POST")' --project kulis-1647d --limit 60 --format='value(timestamp,severity,httpRequest.status,httpRequest.latency,jsonPayload.message,jsonPayload.hata,textPayload)'`).split("\n").map(x => x.slice(0, 420)).join("\n"));
}
