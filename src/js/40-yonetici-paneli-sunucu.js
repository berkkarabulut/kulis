/* ============ YÖNETİCİ PANELİ (sunucu) ============ */
const ADM={tab:"ana",q:"",f:"hepsi",open:null,priv:{},confirm:null,ban:null,conv:null,son:{}};

const WEL=REMOTE?{U:Object.assign({},U),P:POSTS.slice()}:null;
if(REMOTE){
  // örnek kullanıcıları kaldır
  Object.keys(U).forEach(k=>delete U[k]);
  U.anon={n:"Anonim",s:"koc",c:"#8A93A6",g:null,age:"",bio:"",stat:[0,0,0],since:""};
  POSTS.length=0;
  allPosts=function(){if((R.admin&&LS("kulis_adm_hepsi",true))||R.herkesGorsun)return (R.mapped||[]).slice();// yönetici ya da "herkes herkesi görsün" açık: cinsiyet ayrımı yok (Eşleş etkilenmez)
    // yönetici: cinsiyet ayrımı olmadan hepsi
    return (R.mapped||[]).filter(p=>p.u==="me"||p.uid===KULIS_HESAP||(p.anon?(()=>{const t=swTarget();return !t||p.ag===t})():genderOk(p.uid)))};
  seedDemo=function(){seeded=true};
  // yerel kayıt: sadece bu cihaza ait küçük tercihler (tepkilerim, kaydırdıklarım)
  const LKEY="kulis_beta_local";let KDB_UID_SON=null;
  // aynı cihazda başka hesaba girildiyse öncekinin tepkileri ve kaydırdığı kartlar yeni hesaba karışmasın (22 Aralık 2026)
  {const reU=remoteEnterApp;remoteEnterApp=function(){try{if(KDB_UID_SON&&KDB.uid&&KDB_UID_SON!==KDB.uid){state.react={};state.replied=new Set();sw.done=new Set();sw.zaman={};sw.hist=[];sw.used=0}KDB_UID_SON=KDB.uid}catch(e){}return reU.apply(this,arguments)}}
  save=function(){remoteSyncMe()};
  saveData=function(){if(!state.me)return;LSset(LKEY,{uid:R.uid||KDB_UID_SON,day:dayKey(),react:state.react,replied:[...state.replied],sw:{done:[...sw.done],zaman:sw.zaman,used:sw.used,hist:sw.hist.slice(-50)}})};
  loadData=function(){const d=LS(LKEY,null);if(!d)return;KDB_UID_SON=d.uid||null;const today=d.day===dayKey();state.react=d.react||{};state.replied=new Set(today?d.replied||[]:[]);if(d.sw){/* kaydırılan kart 1 hafta gelmez: eski kayıtlar (zamanı yok) bugünden sayılır */const z=d.sw.zaman||{},sinir=Date.now()-7*864e5;(d.sw.done||[]).forEach(id=>{if(!z[id])z[id]=Date.now()});
    sw.zaman={};for(const id in z)if(z[id]>sinir)sw.zaman[id]=z[id];sw.done=new Set(Object.keys(sw.zaman));sw.used=today?d.sw.used||0:0;sw.hist=d.sw.hist||[]}};
  loadData();
  // Eşleş havuzu: karşı cinsin gerçek itirafları
  // anonim itiraflar da gelir (yazarın cinsiyeti karşı cinsse); beğeni yazara anonim kalarak iletilir, eşleşme olmaz
  // kaydırılanlar hesaba bağlı tutulur: başka cihazda kaydırılan itiraf da 1 hafta gelmez
  // eşleştiğin/sohbetin olan kişilerin anonim itirafları: sunucudan numaraları alınır, Eşleş'te çıkmaz (eşleşince yenilenir)
  R.anonTanUid=null;R.anonTanTaze=0;
  const anonTanYenile=()=>{if(!KDB.uid||!KDB.anonTanidik)return;const u=KDB.uid;R.anonTanUid=u;R.anonTanTaze=Date.now();
    KDB.anonTanidik().then(s=>{if(KDB.uid!==u)return;R.anonTan=s;if(document.querySelector("#deck")&&!sw.busy&&!document.querySelector(".swc.drag"))vEsles()}).catch(e=>{R.anonTanUid=null;console.warn("anonTanidik",e&&e.code)})};
  window.anonTanYenile=anonTanYenile;
  const ve0=vEsles;vEsles=function(){if(KDB.uid&&(R.anonTanUid!==KDB.uid||Date.now()-R.anonTanTaze>10*60e3))anonTanYenile();
    if(KDB.uid&&R.haftaUid!==KDB.uid){R.haftaUid=KDB.uid;R.hafta=new Set();R.haftaTs=Date.now();
      KDB.kaydirdiklarim().then(s=>{if(R.haftaUid!==KDB.uid)return;R.hafta=s;if(document.querySelector("#deck")&&!sw.busy&&!document.querySelector(".swc.drag"))vEsles()}).catch(e=>console.warn("kaydirdiklarim",e&&e.code))}
    return ve0.apply(this,arguments)};
  swipePool=function(){const tg=swTarget();const tanidik=new Set([...sw.matched,...(state.chats||[]).map(c=>c.u)]);// eşleştiğin ya da zaten sohbetin olan kişinin kartı bir daha çıkmaz; Gökyüzü sorusunun cevabı (gs) hiç çıkmaz (Berk, 1 Ocak 2027)
  return (R.mapped||[]).filter(p=>p.u!=="me"&&!p.gs&&p.cat!=="selfie"&&(p.anon?!(R.anonTan&&R.anonTan.has(p.id)):!tanidik.has(p.uid)&&!eslesBekle(p.uid))&&!sw.done.has(p.id)&&!(R.hafta&&R.hafta.has(p.id))&&!state.hidden.has("p:"+p.id)&&(p.anon?p.ag===tg:(U[p.uid]&&U[p.uid].g===tg&&!state.hidden.has("u:"+p.uid)))).map(p=>p.anon?{id:p.id,u:"anon",anon:true,cat:p.cat,t:p.t,kart:p.kart}:{id:p.id,u:p.uid,cat:p.cat,t:p.t,kart:p.kart})};
  // yorumlar canlı
  const showPost0=showPost;
  showPost=function(id){
    if(R.cmPid!==id){R.cmPid=id;delete YORUM_OY_SOR[id];KDB.listenComments(id,list=>{list=list.filter(c=>!askidaMi(c));R.cm[id]=list.map(c=>{if(c.anon)return {id:c.id,u:"anon",uid:"anon",anon:true,adm:c.adm&&c.adm.id?c.adm:null,benim:!!(R.myAnonCm&&R.myAnonCm.has(c.id)),t:c.t,ts:c.ts,ago:agoOf(c.ts),re:c.re||null,up:c.up||0,down:c.down||0};if(c.uid!==R.uid&&c.a)putUser(c.uid,c.a,true);return {id:c.id,u:c.uid===R.uid?"me":c.uid,uid:c.uid,t:c.t,ts:c.ts,ago:agoOf(c.ts),re:c.re||null,up:c.up||0,down:c.down||0}});
      const p=(R.mapped||[]).find(x=>x.id===id);if(p)p.cm=R.cm[id];
      if(R.cmPid===id)cmYenile(id)})}
    const p=(R.mapped||[]).find(x=>x.id===id);if(p)p.cm=R.cm[id]||[];
    showPost0(id);
  };
  const close0=closeSheet;closeSheet=function(){if(R.cmPid){KDB.stopComments();R.cmPid=null}close0()};
  // sohbet aç/kapa: mesajları canlı dinle
  const open0=openChat;
  openChat=function(i){const c=state.chats[i];if(!c)return;open0(i);
    const seen=LS("kulis_seen",{});seen[c.id]=Math.max(Date.now(),(c.lastAt||0)+1);LSset("kulis_seen",seen);
    KDB.listenMsgs(c.id,(list,meta)=>{c.hepsi=meta?meta.hepsi:undefined;c.limN=meta?meta.n:0;c.eksik=!!(meta&&meta.eksik);c.msgs=list.map(m=>({id:m.id,me:m.uid===R.uid,t:m.t,ts:m.ts,mod:!!m.mod,sil:!!m.sil,tp:m.tp||null,re:m.re||null,ed:!!m.ed,kind:m.ss?"call":m.tek?"tek":m.img?"img":m.aud?"voice":m.g?"gif":undefined,...(m.ss?{type:"ss"}:{}),src:m.img||m.aud,g:m.g||null,dur:m.dur,acildi:m.tek&&!m.img?1:0,...(m.aud?{din:m.din!==undefined?1:0}:{}),oy:m.oy||null,bekl:!!m.bekl,hata:!!m.hata,yerel:m.yerel||null}));if(typeof MEDYA_GIDEN!=="undefined"&&MEDYA_GIDEN[c.id]&&MEDYA_GIDEN[c.id].length)c.msgs=c.msgs.concat(MEDYA_GIDEN[c.id]);c.ofs=c.hepsi===false?Math.max(0,(c.srvN||0)-c.msgs.filter(m=>m.id).length):0;const s=LS("kulis_seen",{});s[c.id]=Math.max(Date.now(),(c.lastAt||0)+1);LSset("kulis_seen",s);if(state.chats[openIdx]===c){if(typeof sohbetCizPlan==="function")sohbetCizPlan(c);else drawChat()}},50,c.lastAt||0)};
  const closeC0=closeChat;closeChat=function(){KDB.stopMsgs();closeC0()};
  // bildirimleri okundu say
  const notifs0=showNotifs;showNotifs=function(){const ids=state.notifs.filter(n=>!n.read).map(n=>n.id);notifs0();if(ids.length)KDB.markNotifsRead(ids).catch(()=>{})};
  // yerel sahte bildirim üretme
  notify=function(){};
}

if(REMOTE)remoteInit();else
try{const s=JSON.parse(localStorage.getItem("itiraf_me")||"null");if(s&&s.n&&s.s){if(!avTemiz(s.photo))delete s.photo;state.me=s;loadData();render();seedDemo()}else startOnb()}catch(e){startOnb()}
