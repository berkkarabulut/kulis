window.uyu=t=>new Promise(r=>setTimeout(r,t));
{const bos=()=>{const s=Promise.resolve([]),f=()=>{};f.then=s.then.bind(s);f.catch=s.catch.bind(s);f.finally=s.finally.bind(s);return f};
const n=Date.now(),g={uid:"u_ben",listenMsgs:(c,cb)=>setTimeout(()=>cb(Array.from({length:30},(_,i)=>({id:"m"+i,uid:i%3?"u_o":"u_ben",t:"mesaj "+i+(i%4?"":" biraz daha uzun bir mesaj olsun diye yazıldı"),ts:n-(40-i)*6e4})),{hepsi:true,n:50}),10),stopMsgs(){},mesajYukleniyor:()=>false};
window.KDB=new Proxy(g,{get:(o,k)=>k in o?o[k]:typeof k==="string"&&k!=="then"?bos:undefined,set:(o,k,v)=>(o[k]=v,true)});
for(let i=0;i<60&&(typeof putUser!=="function"||typeof openChat!=="function");i++)await uyu(100);
const o=document.querySelector("#onb");if(o)o.hidden=true;document.querySelectorAll("#ckb,.ply-bant,#msfDuvar,#msfGeri").forEach(x=>x.remove());
try{localStorage.setItem("arcana_consent","no");localStorage.setItem("kulis_push_asked","true");localStorage.setItem("kulis_ds_karsila","1")}catch(e){}
state.me={n:"ben",s:"oglak",g:"Erkek",c:"#ff8800",b:{d:1,m:1,y:1990},age:"25-34",bio:"deneme"};state.premium=true;R.uid="u_ben";
U.u_o={n:"karsi",s:"akrep",c:"#7CC4FF",g:"Kadın",age:"25-29",bio:"",stat:[0,0,0],since:""};
R.posts=Array.from({length:14},(_,i)=>({id:"p"+i,uid:"u_o",cat:"ask",t:["Bugün parkta yarım saat hiçbir şey yapmadan oturdum, meğer ne çok özlemişim.","Çok güzel bir hafta olsun değerli kulis arkadaşlarım, dayanın, 2026'nın bitmesine az kaldı!","Rahatça konuşabileceğim arkadaşlarım olsun isterdim."][i%3],ts:n-i*36e5,r:{begen:18-i,bende:1},cm:2,a:{n:"karsi",s:"akrep",c:"#7CC4FF",g:"Kadın"}}));
R.mapped=R.posts.map(mapPost);
state.chats=[{id:"c1",u:"u_o",status:"open",msgs:[],last:"mesaj 29",lastAt:n-6e4,srvN:30}];state.tab="akis";render();scrollTo(0,0);await uyu(600);
document.querySelectorAll("#ckb,.ply-bant,.cf-scrim,#dsKarsila,.ynk").forEach(x=>x.remove());try{closeSheet()}catch(e){}}
