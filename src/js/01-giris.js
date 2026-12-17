// davet linkiyle gelindiyse davet edeni hatırla (kayıtta sunucuya iletilir)
try{const rf=new URLSearchParams(location.search).get("ref");if(rf&&/^[A-Za-z0-9]{10,40}$/.test(rf)&&!localStorage.getItem("kulis_ref"))localStorage.setItem("kulis_ref",rf)}catch(e){}
// reklam/tanıtım kaynağı (?k=b1 gibi): ilk geldiği kaynak 30 gün hatırlanır, kayıtta sunucuya iletilir; link başkasına geçmesin diye adresten silinir
const KAYNAK_RE=/^(b([1-9]|1[0-2])|tt[1-6]|fb[1-3]|ig|r([1-9]|1[0-9]|20))$/;let KAYNAK_YENI=null;
try{const q=new URLSearchParams(location.search),k=(q.get("k")||"").toLowerCase();
  if(KAYNAK_RE.test(k)){KAYNAK_YENI=k;let e=null;try{e=JSON.parse(localStorage.getItem("kulis_kaynak")||"null")}catch(x){}
    if(!e||Date.now()-e.t>30*864e5)localStorage.setItem("kulis_kaynak",JSON.stringify({k,t:Date.now()}))}
  // kt: Instagram içinden Chrome/Safari'ye geçen kişinin kaynağı. Ziyaret ilk açılışta sayıldığı için burada tekrar sayılmaz, sadece hatırlanır.
  const kt=(q.get("kt")||"").toLowerCase();
  if(!KAYNAK_YENI&&KAYNAK_RE.test(kt)){let e=null;try{e=JSON.parse(localStorage.getItem("kulis_kaynak")||"null")}catch(x){}
    if(!e||Date.now()-e.t>30*864e5)localStorage.setItem("kulis_kaynak",JSON.stringify({k:kt,t:Date.now()}))}
  if(q.has("k")||q.has("kt")){q.delete("k");q.delete("kt");history.replaceState(null,"",location.pathname+(q.toString()?"?"+q:"")+location.hash)}}catch(e){}
function kaynakAl(){try{const e=JSON.parse(localStorage.getItem("kulis_kaynak")||"null");return e&&KAYNAK_RE.test(e.k)&&Date.now()-e.t<30*864e5?e.k:null}catch(x){return null}}
const REMOTE=(()=>{try{return localStorage.getItem("kulis_remote")!=="0"}catch(e){return true}})();