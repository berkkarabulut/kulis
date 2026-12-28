// Destek asistanının soru-cevap kayıtları (destekLog, 30 gün), bilemediği sorular ve panelden eklenen cevaplar. Sadece okur.
// İş kayıtları herkese açık: içerik ASLA açık yazılmaz, tek kullanımlık açık anahtarla şifrelenir. Üye kimliği ve adı verilmez (aynı kişi "k1, k2").
import admin from "firebase-admin"; import { sifrele } from "../denetim/sifre.mjs";
const ACIK = "MIIBojANBgkqhkiG9w0BAQEFAAOCAY8AMIIBigKCAYEAvxlcUtHN5FoT1Fs92TkdgS5/DLWzDCXej0j+vXDjnkJHFoqgkgmBaHwMUvkz584AxXumZaf/kr2Hvg1b4uSteRoSjsogC43DsRsyoTSgwI0okkGuB2n/bXoo/c71+C2A4LfUkW/K0Kck2c7gWV7c1l2oHURwy0EutEmIlnvwBOMwV5QJCgW0KZofk024mh2IbpvIZfVh1V+UY88mYDtxSVnuqcjQk9k6Ni372uXD6+ksh7dMu//4FVs98BbxJUUrVLcxrf2oBx8j6Oc8gGqM3XbUGaRh/fCib5LHys1j7YPDLOHV+/V2Jv4YZ48HeKZE2wQrSw0CEyK95e/eS53q3M0dnBfVHjiModn+6LscG/i+hx+ORsp2snhCMgO5anrkouz9uDngwibPpktT+92QAgTcLxJrbrOQzXFYCxB5+c0T2YlNUQHVSS53YATPqY2Ypmdzke4hE3nVkgeROWpppTlgeVNYktoHSOdw8RpjD+Yfw3LhadRfgtepsgf4DVSlAgMBAAE=";
admin.initializeApp({ projectId: "kulis-1647d" }); const db = admin.firestore();
const ms = v => v && v.toMillis ? v.toMillis() : 0, kim = new Map(), ad = u => { if (!kim.has(u)) kim.set(u, "k" + (kim.size + 1)); return kim.get(u); };
const log = (await db.collection("destekLog").orderBy("ts", "desc").limit(3000).get()).docs.map(d => { const v = d.data(); return { t: ms(v.ts), u: ad(v.uid), s: v.s, c: v.c, tur: v.tur, id: v.id || v.kaynak || null, durum: v.durum || null, neden: v.neden || null }; });
const bil = (await db.collection("destekBilinmeyen").limit(500).get()).docs.map(d => { const v = d.data(); return { t: v.t, n: v.n, ok: !!v.cevaplandi }; });
const sss = (await db.collection("destekSSS").limit(200).get()).docs.map(d => ({ s: d.data().s, c: d.data().c, git: d.data().git || null }));
console.log("KDT_SAYI", JSON.stringify({ log: log.length, bil: bil.length, sss: sss.length }));
(sifrele(ACIK, { log, bil, sss }).match(/.{1,4000}/g) || []).forEach((x, i) => console.log("KDT_P" + String(i).padStart(4, "0") + " " + x)); console.log("KDT_SON");
