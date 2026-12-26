/* ============ YARIM KALAN FOTOĞRAF (21 Aralık 2026) ============
   Dayanıklılık testinde bulundu: fotoğraf yüklenirken sayfa yenilenince (uygulama kapanınca) fotoğraf kayboluyordu.
   WhatsApp gibi: gönderilen fotoğraf, sunucu onaylayana kadar cihazda (IndexedDB) saklanır. Uygulama açılınca yarım kalanlar
   kendiliğinden gönderilir; yüklendiyse tekrar yüklenmez, mesaj kimliği sabit olduğu için iki kez de gitmez. */
const MKAL={db:null,ac(){return this.db||(this.db=new Promise((ok,no)=>{try{const r=indexedDB.open("kulis-giden",1);r.onupgradeneeded=()=>{try{r.result.createObjectStore("foto",{keyPath:"k"})}catch(e){}};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}catch(e){no(e)}}))},
  async is(mod,fn){const d=await this.ac();return new Promise((ok,no)=>{const t=d.transaction("foto",mod),s=t.objectStore("foto");let sonuc;try{sonuc=fn(s)}catch(e){no(e);return}t.oncomplete=()=>ok(sonuc&&sonuc.result!==undefined?sonuc.result:sonuc);t.onerror=()=>no(t.error)})}};
function medyaKaliciKaydet(r){MKAL.is("readwrite",s=>s.put(r)).catch(()=>{})}
function medyaKaliciGuncelle(k,ek){MKAL.is("readwrite",s=>{const g=s.get(k);g.onsuccess=()=>{if(g.result)s.put({...g.result,...ek})}}).catch(()=>{})}
function medyaKaliciSil(k){MKAL.is("readwrite",s=>s.delete(k)).catch(()=>{})}
{let yapildi=null;
  const devam=async()=>{
    try{
      if(!REMOTE||!window.KDB||!R.uid||typeof state==="undefined"||!state.chats||!state.chats.length||yapildi===R.uid)return;
      yapildi=R.uid;
      const l=await MKAL.is("readonly",s=>s.getAll());
      for(const r of (l||[])){
        if(!r||r.uid!==R.uid)continue;
        if(Date.now()-(r.at||0)>7*864e5){medyaKaliciSil(r.k);continue}// bir haftadan eski: bırak
        const c=state.chats.find(x=>x.id===r.cid);if(!c)continue;
        if((MEDYA_GIDEN[c.id]||[]).some(x=>x.mk===r.k))continue;
        const src=r.f?URL.createObjectURL(r.f):null;
        const tmp=r.ses?{me:true,kind:"voice",src,dur:r.dur,dl:r.dl,re:r.re||null,sending:true,bekl:true,ts:r.at,mk:r.k,kid:r.kid}:r.tek?{me:true,kind:"tek",src:null,t:"",sending:true,mk:r.k,kid:r.kid}:{me:true,kind:"img",src,t:r.v||"",sending:true,mk:r.k,kid:r.kid};
        medyaGidenEkle(c,tmp);if(state.chats[openIdx]===c&&c.msgs&&!c.msgs.includes(tmp)){c.msgs.push(tmp);drawChat()}
        if(r.ses){sesGonderCalis(c,tmp,[r.f],r.url||null);continue}
        medyaGonderCalis(c,tmp,r.f,r.v||"",!!r.tek,r.url||null,src);
      }
    }catch(e){}
  };
  setInterval(devam,1500);
}
