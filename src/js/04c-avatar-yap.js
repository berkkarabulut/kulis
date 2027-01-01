/* ============ KENDİN YAP AVATAR: PARÇALAR VE KOD (1 Ocak 2027) ============
   Berk: "hepsini custom yapsak, saç sakal kıyafet", "kadınlarla erkekleri ayırırsın", "erkekler de küpe takabilir", "pozlarını da seçsinler".
   Üyenin kaydında resim değil kısa kod durur: "preset:y1…" (69 harf ve rakam). Çizim her telefonda koddan yapılır, akışta hemen gerektiği için ana pakettedir.
   Seçim ekranı ayrı pakettedir: gec/avatar-yap.js. Çizim yardımcıları ve hazır saçlar 04-avatarlar.js'ten gelir.
   DİKKAT: kayıtlı kodlar sıra numarası tutar. Listelere (SAC, KIYAFET, renkler…) yeni parça SADECE SONA eklenir, araya eklenmez, silinmez, sırası değişmez.
   ALAN listesine yeni alan eklenirse sürüm "y2" olur, "y1" okunmaya devam eder.
   Bozuk ya da bilinmeyen kod null döner, üye baş harf kutusuyla görünür. Test: tests/site/avatar-yap.mjs */
const AVY=(()=>{
const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const kar=(a,b,o)=>{const x=hx(a),y=hx(b);return "#"+x.map((v,i)=>Math.round(v+(y[i]-v)*o).toString(16).padStart(2,"0")).join("")};
const acik=(c,o)=>kar(c,"#ffffff",o),koyu=(c,o)=>kar(c,"#0a0610",o),isikli=h=>{const[r,g,b]=hx(h);return .3*r+.59*g+.11*b};
const uclu=c=>[acik(c,.2),c,koyu(c,.42)];
const ayna=x=>`<g transform="translate(400 0) scale(-1 1)">${x}</g>`;
const KA=id=>KISI_AVATAR.find(o=>o.id===id);
/* ---------- RENKLER ---------- */
const TEN=[["#FEEEE3","#F6DDCB","#DBAF95"],["#FBE2D2","#F2D3BE","#CE9F85"],["#FBE0CF","#F1C6AC","#D49A7E"],["#F8DBC4","#E9BC9A","#C78D6E"],["#F5CFAE","#DFA97F","#B57850"],["#EBBE96","#CF9468","#9C6440"],["#D9A478","#BC7F54","#8A5535"],["#BF8259","#9C6644","#6F432A"],["#A56C48","#7D4C31","#553020"],["#7E5038","#5C3724","#3A2015"]];
const SACR=["#1D1A20","#2B1D17","#38201A","#54301D","#6B3E26","#8A5632","#A5532A","#C2491F","#C9954F","#E0B866","#8F8D98","#DCD6D0","#B23A5E","#7B5BD6","#3E7CC4","#3F9E86"];
const GOZR=["#3E2616","#5A3A26","#6B4A24","#5F7A3E","#3F8A5C","#2E7F78","#4F86B8","#5B8FB9","#7C8794","#8C5BB5"];
const DUDAKR=[null,"#D98078","#DB6A6A","#D64550","#C22F41","#A81E3A","#8A2848","#B8607E","#A05A4A","#6B2238"];
const FARR=[null,"#9A5A50","#C98A4B","#C2587E","#7B5BD6","#3E7CC4","#2F8468","#2A2230"];
const KUMAS=["#15121A","#F6F1E8","#8F8D98","#26375A","#4F7FC8","#6CC5D8","#2F7F83","#24624A","#8FA06A","#E9B24E","#E8743B","#E8505B","#A02338","#F19AB6","#7B5BD6","#6B4A34","#D8B07A"];
const ZEMINR=["#C2354A","#E0705A","#F2B84B","#8FA06A","#27A08B","#4C93AE","#3F66C6","#6B4FD0","#B65BC4","#F19AB6","#C9A27E","#39405C"];
const METAL=["#F0C36B","#D9DCE4","#E3A08C","#1B1722","#E8505B","#4F7FC8","#2FA58E","#F6F1E8"];
/* ---------- YÜZ ---------- */
const YUZ={k:[AV_YUZ.k,
"M132 168C132 112 160 86 200 86S268 112 268 168C269 208 259 234 239 252 225 264 212 269 200 269S175 264 161 252C141 234 131 208 132 168Z",
"M138 166C138 112 164 86 200 86S262 112 262 166C262 204 250 236 230 258 218 272 208 279 200 279S182 272 170 258C150 236 138 204 138 166Z",
"M134 166C134 112 162 86 200 86S266 112 266 166C266 206 264 228 249 249 233 267 216 273 200 273S167 267 151 249C136 228 134 206 134 166Z",
"M132 162C132 110 160 86 200 86S268 110 268 162C268 198 249 226 229 250 217 264 208 275 200 275S183 264 171 250C151 226 132 198 132 162Z"],
e:[AV_YUZ.e,
"M130 166C130 110 160 82 200 82S270 110 270 166C271 208 264 234 246 252 232 266 216 273 200 273S168 266 154 252C136 234 129 208 130 166Z",
"M134 162C134 108 162 82 200 82S266 108 266 162C266 200 260 228 243 252 229 272 214 281 200 281S171 272 157 252C140 228 134 200 134 162Z",
"M131 162C131 108 160 82 200 82S269 108 269 162C269 204 269 230 257 249 244 270 220 277 200 277S156 270 143 249C131 230 131 204 131 162Z",
"M131 160C131 108 160 82 200 82S269 108 269 160C269 198 256 226 236 252 222 270 210 278 200 278S178 270 164 252C144 226 131 198 131 160Z"]};
const DETAY={cil:["Çil",t=>[[158,207],[166,212],[151,213],[173,206],[160,218],[242,207],[234,212],[249,213],[227,206],[240,218],[196,204],[204,207]].map(([x,y])=>avC(x,y,1.8,t[2],.85)).join("")],
ben1:["Yanakta ben",()=>avC(238,224,3,"#3A1E16")],ben2:["Dudak üstü ben",()=>avC(222,229,2.6,"#3A1E16")],
gamze:["Gamze",t=>avS("M166 232C161 238 161 244 165 249M234 232C239 238 239 244 235 249",t[2],2.6,'opacity=".8"')],
kirisik:["Yüz çizgileri",t=>avS("M172 122C188 118 212 118 228 122M178 133C192 130 208 130 222 133M143 190C139 194 137 198 136 203M257 190C261 194 263 198 264 203M172 222C165 229 162 236 163 243M228 222C235 229 238 236 237 243",t[2],2.2,'opacity=".7"')],
yara:["Kaşta çizik",t=>avS("M240 142L232 168",t[0],4.5)],
morluk:["Uykusuz göz altı",()=>avS("M156 194C163 200 174 200 182 195M244 194C237 200 226 200 218 195","#6A3F5C",4,'opacity=".3"')],
bant:["Yara bandı",()=>`<g transform="rotate(-12 200 196)"><rect x="180" y="189" width="40" height="14" rx="7" fill="#EBC197"/><rect x="193" y="189" width="14" height="14" fill="#D9A676"/></g>`]};
/* ---------- GÖZ: [ad, genişlik, yükseklik, açı, kapalı] ---------- */
const GOZ=[["Klasik",1,1,0],["İri",1.13,1.22,0],["Badem",1.1,.92,5],["Çekik",1.08,.74,9],["Düşük",1.06,.92,-8],["Kısık",1.02,.6,0],["Ufak",.84,.86,0],["Gülen",1,1,0,1],["Kapalı",1,1,0,2],["Göz kırpan",1,1,0,3]];
const KIRPIK=["Yok","Hafif","Gür"],BAKIS=[["Karşıya",0,0],["Sağa",3.4,0],["Sola",-3.4,0],["Yukarı",0,-2.4],["Aşağı",0,2.2]];
function ciz_goz(s,t){const G=GOZ[s.goz],b=BAKIS[s.bakis],kt=t[2],lash=s.kirpik>0,far=renk(FARR,s.far),r=renk(GOZR,s.gozr);let h="";
[[169,1],[231,-1]].forEach(([x,y],i)=>{const T=`transform="translate(${x} 180) scale(${y} 1) rotate(${G[3]}) scale(${G[1]} ${G[2]})"`;
 if(G[4]&&(G[4]<3||i)){const gul=G[4]!==2;h+=(far?`<g ${T}>${avP("M-19 0C-12 -16 9 -17 17 -1 8 -7 -8 -7 -19 0Z",far,'opacity=".5"')}</g>`:"")+`<g ${T}>${avS(gul?"M-14 3C-8 -7 8 -7 14 2":"M-14 -2C-8 7 8 7 14 -1","#2A1712",lash?4:3.5)}${lash?avS(gul?"M-13 2L-20 -1M-10 -2L-16 -7":"M-13 0L-19 4M-8 4L-12 10M-1 6L-2 12","#2A1712",2.4):""}</g>`;return}
 const ak=lash?"M-15 1C-9 -11 8 -12 15 1 8 9 -7 9 -15 1Z":"M-14 1C-8 -8 8 -9 14 1 8 8 -7 8 -14 1Z";
 h+=`<clipPath id="g${i}"><path d="${ak}"/></clipPath><g ${T}>${far?avP("M-20 -2C-14 -19 9 -21 18 -4 8 -11 -8 -11 -20 -2Z",far,'opacity=".62"'):lash?avP("M-19 -3C-13 -17 8 -19 17 -5 8 -12 -8 -12 -19 -3Z",kt,'opacity=".5"'):avS("M-14 -9C-6 -15 8 -15 15 -8",kt,2.4,'opacity=".6"')}${avP(ak,"#FFF9F3")}<g clip-path="url(#g${i})"><g transform="scale(${1/G[1]} ${1/G[2]}) rotate(${-G[3]}) scale(${y} 1) translate(${b[1]} ${b[2]})">${avC(0,-1,8.4,koyu(r,.35))}${avC(0,-1,7.2,r)}${avC(0,-1,3.9,"#140C0A")}${avC(-2.6,-4,2.3,"#fff")}${avC(2.8,2,1.1,"#fff",.7)}</g></g>`+
 (lash?avP("M-23 -6C-17 -5 -15 -4 -13 -5 -6 -13 8 -14 16 1 8 -7 -6 -8 -14 2 -19 1 -22 -2 -23 -6Z","#22130F")+(s.kirpik>1?avS("M-14 -4L-22 -12M-8 -9L-14 -18M0 -11L-3 -20","#22130F",2.3):""):avS("M-14.5 0C-8 -9 8 -10 14.5 1","#2A1712",3.4))+avS("M-9 8C-3 11 5 10 10 7",kt,1.8,'opacity=".7"')+`</g>`});return h}
/* kaş: [ad, yol(0 ince,1 dolgun), kalınlık, açı, yükseklik] */
const KAS=[["İnce",0,1.2,0,0],["Klasik",0,2.6,0,0],["Dolgun",1,2.6,0,0],["Kalın",1,6,0,0],["Düz",2,3,0,1],["Kavisli",3,2.6,0,-2],["Çatık",1,3,11,4],["Kalkık",0,3,-5,-8],["Üzgün",0,3,-13,-1],["Tek kaş havada",1,3,0,0,1],["Yok",0,0,0,0,2]];
const KASY=["M150 161C158 150 172 148 187 155 172 153 160 154 150 161Z","M147 161C154 149 172 147 188 155L187 161C173 155 160 155 147 161Z","M148 155C160 151 176 151 188 154L188 159C176 157 160 157 148 159Z","M147 164C154 143 172 142 188 157 172 148 160 149 147 164Z"];
function ciz_kas(s,c){const K=KAS[s.kas];if(K[5]===2)return"";const p=u=>`<g transform="translate(168 ${156+K[4]-u}) rotate(${K[3]-(u?4:0)}) translate(-168 -156)">${avP(KASY[K[1]],c,`stroke="${c}" stroke-width="${K[2]}" stroke-linejoin="round"`)}</g>`;return p(0)+ayna(p(K[5]?10:0))}
/* ---------- BURUN ---------- */
const BURUN=[["Klasik",1,1],["Küçük",.8,.82],["İnce uzun",.84,1.14],["Geniş",1.3,1.02],["Kemerli",1.02,1.12,1],["Kalkık",.95,.9,2],["Büyük",1.25,1.2]];
function ciz_burun(s,t){const B=BURUN[s.burun];return `<g transform="translate(200 ${B[3]===2?194:197}) scale(${B[1]} ${B[2]}) translate(-200 -196)">`+avP("M206 168C207 188 214 204 213 214 211 221 204 222 200 222 206 214 203 190 206 168Z",t[2],'opacity=".45"')+(B[3]===1?avP("M204 166C216 180 217 192 209 206 211 192 209 180 204 166Z",t[2],'opacity=".8"'):"")+(B[3]===2?avS("M189 213C191 220 196 218 200 220 204 218 209 220 211 213",t[2],2.6)+avC(195,217,1.8,t[2])+avC(205,217,1.8,t[2]):avS("M188 216C191 222 196 221 200 223 204 221 209 222 212 216",t[2],2.6))+avS("M197 184C196 194 195 202 196 209",t[0],3.4,'opacity=".5"')+"</g>"}
/* ---------- AĞIZ ---------- */
const AGIZ=["Tebessüm","Dişli gülüş","Ciddi","Yarım gülüş","Kahkaha","Üzgün","Öpücük","Dil çıkaran","Şaşkın"],DUDAK=[["İnce",.8],["Normal",1],["Dolgun",1.24]];
function ciz_agiz(s,t){const dr=renk(DUDAKR,s.dudakr),d=dr||(s.f?kar(t[1],"#B23A48",.55):kar(t[2],"#9A3A3A",.18)),o={f:s.f,ten:t,dudak:d},k=koyu(d,.55);let h;
 const ic="#6A2428";
 switch(s.agiz){
 case 1:h=s.f?avAgiz({...o,dis:1}):avP("M175 236C190 241 210 241 225 236 219 254 210 260 200 260S181 254 175 236Z",d)+avP("M178 238C190 242.500 210 242.500 222 238 217 251 209 256 200 256S183 251 178 238Z",ic)+avP("M181 239.500C191 243.500 209 243.500 219 239.500 217 246 210 248 200 248S183 246 181 239.500Z","#FFF7F0");break;
 case 2:h=avP("M180 241C190 235 196 234 200 236 204 234 210 235 220 241 212 249 206 251 200 251S188 249 180 241Z",d)+avS("M181 241.500C192 242.500 208 242.500 219 241.500",k,2.2);break;
 case 3:h=`<g transform="rotate(-7 200 242) translate(3 0)">${avAgiz(o)}</g>`+avS("M226 231C230 234 231 238 230 242",t[2],2.4);break;
 case 4:h=avP("M170 233C186 238 214 238 230 233 228 258 215 269 200 269S172 258 170 233Z",d)+avP("M174 236C188 240.500 212 240.500 226 236 223 256 213 265 200 265S177 256 174 236Z",ic)+avP("M177 237C189 241 211 241 223 237 221 246 212 248 200 248S179 246 177 237Z","#FFF7F0")+avP("M184 259C190 251 210 251 216 259 211 264 206 265 200 265S189 264 184 259Z","#E0737A");break;
 case 5:h=avP("M180 249C188 238 196 236 200 238 204 236 212 238 220 249 212 246 206 252 200 252S188 246 180 249Z",d)+avS("M181 249C190 241 210 241 219 249",k,2.2);break;
 case 6:h=avP("M189 237C193 230 198 231 200 234 202 231 207 230 211 237 216 244 209 251 200 251S184 244 189 237Z",d)+avS("M190 241C196 238 204 238 210 241",k,2)+avS("M196 247H203","#fff",2,'opacity=".5"');break;
 case 7:h=avP("M178 236C190 241 210 241 222 236 217 252 209 257 200 257S183 252 178 236Z",d)+avP("M181 238.500C191 242 209 242 219 238.500 215 250 208 254 200 254S185 250 181 238.500Z",ic)+avP("M187 246C194 243 206 243 213 246L213 260C213 275 187 275 187 260Z","#EE7C86")+avS("M200 249V262","#C4525E",2.4);break;
 case 8:h=`<ellipse cx="200" cy="246" rx="13" ry="15" fill="${d}"/><ellipse cx="200" cy="246" rx="9" ry="11" fill="${ic}"/>`;break;
 default:h=avAgiz(o)}
 return `<g transform="translate(200 243) scale(${s.agiz>3?1:.96+.04*DUDAK[s.dudak][1]} ${DUDAK[s.dudak][1]}) translate(-200 -243)">${h}</g>`}
/* ---------- SAÇ ---------- */
/* Hazır avatarlardaki saçı alır, seçilen renge boyar */
function boya(x,src,c){const p=[acik(c[0],.12),...c],L=src.map(isikli);return x.replace(/#[0-9A-Fa-f]{6}\b|#fff\b/g,h=>{if(h==="#fff")h="#ffffff";const l=isikli(h);if(l>L[0]*1.12+4)return p[0];let m=0;L.forEach((v,i)=>{if(Math.abs(v-l)<Math.abs(L[m]-l))m=i});return p[m+1]})}
const cik=(x,...a)=>a.reduce((h,y)=>h.split(y).join(""),x||"");
const hz=(id,sil=[],ek)=>c=>{const o=KA(id);return{arka:boya(cik(o.arka,...sil),o.sac,c),on:boya(cik(o.on,...sil),o.sac,c).replace("138 138 135 154 133 174Z","138 138 133 174Z"),once:boya(o.once||"",o.sac,c),kulaksiz:o.kulaksiz,...(ek?ek(c):{})}};
const TEPE="M122 166C114 84 154 48 200 48S286 84 278 166L262 200 138 200Z",GERI=c=>boya(cik(KA("k4").on,avC(131,211,4.5,"#FFF6E4"),avC(269,211,4.5,"#FFF6E4")),KA("k4").sac,c);
const K14SIL=()=>{const x=KA("k14").on;return [x.slice(x.indexOf(avS("M156 80C176 62 224 62 244 80","#E8B552",5)))]};
const tel=(d,c,o=.5)=>avS(d,acik(c[0],.12),2.8,`opacity="${o}"`);
const YAN=(o)=>avP("M133 170C124 128 136 74 200 72 264 74 276 128 267 170 266 146 262 126 250 112 224 102 176 102 150 112 138 126 134 146 133 170Z","url(#s)",`opacity="${o}"`);
const SAC=[
["Uzun dalgalı","k",hz("k7",[avKupe("#F0C36B",13)])],["Uzun düz","k",hz("k1")],["Uzun, yandan","k",hz("k6")],["Omuz hizası","k",hz("k2")],["Küt, kaküllü","k",hz("k8")],
["Uzun, kaküllü","k",c=>({...hz("k1")(c),on:avP("M114 214C100 104 138 42 200 42S300 104 286 214C276 196 268 178 264 150 232 141 168 141 136 150 132 178 124 196 114 214Z","url(#s)")+tel("M160 70C152 96 150 120 150 142M184 62C178 92 177 118 177 140M214 62C221 92 222 118 222 140M240 70C248 96 250 120 250 142",c),kulaksiz:1})],
["Perde kakül","k",c=>({...hz("k6")(c),on:avP("M200 74C188 120 152 134 137 178 128 200 122 216 114 240 98 164 110 42 200 42S302 164 286 240C278 216 272 200 263 178 248 134 212 120 200 74Z","url(#s)")+tel("M196 70C180 104 146 124 128 176M182 62C158 90 130 116 120 172M204 70C220 104 254 124 272 176M218 62C242 90 270 116 280 172",c),kulaksiz:1})],
["Kıvırcık","k",hz("k9",[avKupe("#F5CE74",16)])],["Uzun kıvırcık","k",hz("k3",[avP("M125 208L133 224 125 240 117 224ZM275 208L283 224 275 240 267 224Z","#E8505B")])],
["Afro","k",c=>({arka:avBukle([[200,20,40],[150,28,40],[250,28,40],[106,58,40],[294,58,40],[78,102,40],[322,102,40],[70,150,38],[330,150,38],[82,196,36],[318,196,36],[106,230,30],[294,230,30],[140,80,50],[260,80,50],[120,150,44],[280,150,44]],c[0],c[1],c[2]),on:avBukle([[146,100,24],[172,82,26],[202,76,27],[232,82,26],[256,100,24],[128,124,18],[272,124,18]],c[0],c[1],c[2])})],
["Topuz","k",c=>{const o=KA("k4");return{arka:boya(o.arka,o.sac,c),on:GERI(c)}}],["Büyük topuz","k",c=>{const o=KA("k14");return{arka:boya(o.arka,o.sac,c),on:boya(cik(o.on,...K14SIL()),o.sac,c)}}],
["İki topuz","k",c=>({arka:[132,268].map(x=>avC(x,58,35,"url(#s)")+tel(`M${x-20} 54C${x-12} 36 ${x+12} 34 ${x+20} 50M${x-16} 70C${x-6} 54 ${x+10} 54 ${x+18} 66`,c)).join("")+avP(TEPE,"url(#q)"),on:GERI(c)+avS("M200 54V98",c[2],3,'opacity=".5"')})],
["At kuyruğu","k",c=>({arka:avP("M196 50C214 2 306 8 334 92 352 156 330 196 336 262 322 306 300 318 286 330 296 284 280 246 282 196 284 140 262 84 196 50Z","url(#q)")+tel("M240 40C296 56 318 110 312 180 308 220 314 262 302 300M262 30C322 60 334 120 326 190",c)+avP(TEPE,"url(#q)"),on:GERI(c)+avS("M222 48C230 42 238 40 246 42","#E8505B",9)})],
["Tek örgü","k",hz("k12")],["İki örgü","k",c=>{const a=hz("k12")(c);return{...a,once:a.once+ayna(a.once)}}],
["Kısa, yana taralı","k",hz("k15",[avC(132,209,4.5,"#FFFDF8"),avC(268,209,4.5,"#FFFDF8")])],
["Yarım toplu","k",c=>{const a=hz("k1")(c);return{arka:avC(200,36,28,"url(#s)")+tel("M182 32C188 18 212 16 220 28",c)+a.arka,on:GERI(c)+avP("M126 150C112 190 120 240 112 300 96 260 102 190 126 150ZM274 150C288 190 280 240 288 300 304 260 298 190 274 150Z","url(#s)"),kulaksiz:1}}],
["Kısa, dikenli","e",hz("e1")],["Yandan ayrık","e",hz("e2")],["Yukarı taralı","e",hz("e7")],["Kabarık","e",hz("e11")],["Briyantinli","e",hz("e14")],["Ağırbaşlı","e",hz("e12")],["Dağınık","e",hz("e4")],["Üç numara","e",hz("e5")],
["Yanlar sıfır","e",c=>({on:YAN(.38)+avP("M143 122C132 72 164 42 208 42 254 42 274 76 260 122 244 104 168 100 143 122Z","url(#s)")+tel("M160 104C166 76 186 60 212 56M186 98C194 78 212 66 236 64M216 98C224 84 236 76 250 78",c)})],
["Dökümlü perçem","e",c=>({on:avP("M131 180C112 118 122 46 202 42 282 46 290 118 269 180 268 162 264 150 257 142 246 154 228 156 216 140 204 156 180 158 168 144 158 156 146 154 141 150 135 160 133 168 131 180Z","url(#s)")+tel("M168 142C164 110 176 76 200 58M216 138C220 108 214 80 204 60M141 148C140 112 156 80 184 62M257 140C256 108 242 78 220 60",c)})],
["Ortadan ayrık","e",c=>({on:avP("M200 70C192 106 162 120 147 150 140 160 135 170 131 184 108 112 126 42 200 42S292 112 269 184C265 170 260 160 253 150 238 120 208 106 200 70Z","url(#s)")+tel("M196 66C180 96 150 112 136 150M182 56C158 78 136 100 128 140M204 66C220 96 250 112 264 150M218 56C242 78 264 100 272 140",c)})],
["Kıvırcık üst","e",hz("e9")],["Gür kıvırcık","e",hz("e3")],["Erkek topuzu","e",hz("e8")],["Ense uzun","e",hz("e6")],["Uzun, rockçı","e",hz("e16")],
["Mohikan","e",c=>({on:YAN(.3)+avP("M168 108C152 54 176 4 204 2 232 8 246 56 232 108 212 100 188 100 168 108Z","url(#s)")+tel("M184 98C178 64 186 36 200 18M200 96C200 64 204 40 208 22M218 98C224 66 220 42 212 26",c)})],
["Rasta","e",c=>{let a="",b="";for(let i=0;i<13;i++){const x=124+i*12.7,u=300+(i*37%40);a+=avS(`M${200+(x-200)*.7} 70C${x} 120 ${x+(x-200)*.16} 210 ${x+(x-200)*.14+(i%3-1)*3} ${u}`,i%2?c[1]:c[2],15)+""}
 [[160,56,116,140,116,262],[172,52,130,120,130,214],[240,56,284,140,284,262],[228,52,270,120,270,214]].forEach(([x,y,p,q,m,n],i)=>b+=avS(`M${x} ${y}C${p} ${q-40} ${p} ${q} ${m} ${n}`,i%2?c[1]:c[0],14));
 return{arka:a,on:avP("M131 172C118 98 150 42 200 42S282 98 269 172C262 130 240 106 200 100 160 106 138 130 131 172Z","url(#s)")+b+tel("M176 98C178 76 184 62 190 50M200 98V48M224 98C222 76 216 62 210 50",c),kulaksiz:1}}],
["Tepesi açık","e",c=>({on:avP("M131 186C122 150 126 122 142 104 148 124 142 156 139 190Z","url(#s)")+ayna(avP("M131 186C122 150 126 122 142 104 148 124 142 156 139 190Z","url(#s)"))+avS("M178 90C190 84 206 82 222 88M172 98C190 90 214 90 230 98",c[1],2.4,'opacity=".45"')})],
["Kel","e",c=>({on:avS("M164 104C174 94 188 90 200 90","#fff",7,'opacity=".3"')})],
["Başörtüsü","o",c=>ortu("k10",c)],["Şal","o",c=>ortu("k5",c)]];
function ortu(id,c){const o=KA(id);let on=o.on;if(id==="k5")on=on.replace("#5C3350","#000001");on=boya(on.replace("#000001","@@"),o.sac,c).replace("@@",koyu(c[1],.5));return{arka:boya(o.arka,o.sac,c),on,kulaksiz:1,ortu:1}}
/* ---------- SAKAL / BIYIK (1 Ocak 2027, üçüncü çizim) ----------
   Saçla aynı dil: pürüzsüz şekil, açıktan koyuya geçiş, akış yönünde birkaç ince tel. Tek tek kıl çizilmez (Berk: "kötü", diken gibi duruyordu).
   Yanak kenarı, altındaki yarı saydam gölgeyle yumuşar. Favoriler saçın altından başlar. */
const gecis=(id,b)=>avL(id,[acik(b[0],.06),b[1],koyu(b[1],.28)],'x1=".05" y1="0" x2=".9" y2="1"');
const teller=(l,c,o,w=2.6)=>`<g fill="${c}" opacity="${o}">${l.map(p=>`<path d="${uzuv(p,w*.5,w*.22,0,3).d}"/>`).join("")}</g>`;
const iki=h=>h+ayna(h);
const AGZ="M179 239C187 234 213 234 221 239 220 251 211 257 200 257S180 251 179 239Z";
const ust_="C267 182 262 205 247 217 236 225 223 226 213 222 208 220 204 221 200 224 196 221 192 220 187 222 177 226 164 225 153 217 138 205 133 182 132 158Z";
/* alt: çene çizgisinden ne kadar uzar; genis: yanlarda ne kadar dolgun */
const sakalYol=(alt,g=0)=>`M132 158C${130-g} 196 ${132-g} 226 ${146-g} 249 ${158-g*.5} ${268+alt*.7} ${180-alt*.06} ${281+alt} 200 ${281+alt}S${242+g*.5} ${268+alt*.7} ${254+g} 249C${268+g} 226 ${270+g} 196 268 158`+ust_;
const yanTel=alt=>[[[135,188],[137,224],[157,256+alt*.5]],[[142,206],[146,236],[169,268+alt*.7]],[[153,219],[158,246],[182,275+alt*.85]],[[167,227],[170,254],[192,279+alt]]];
const yanTel2=alt=>[[[138,198],[142,232],[163,263+alt*.6]],[[148,214],[152,242],[176,272+alt*.75]],[[174,232],[177,258],[197,276+alt]]];
const golgeS=(d,b,o=.2)=>`<g clip-path="url(#f)"><path d="${d}" fill="none" stroke="${b[1]}" stroke-width="7" opacity="${o*.45}"/><path d="${d}" fill="none" stroke="${b[1]}" stroke-width="3.4" opacity="${o*.8}"/></g>`;
const govdeS=(b,d,ic,o=1)=>gecis("sg",b)+golgeS(d,b)+`<path d="${d}${AGZ}" fill-rule="evenodd" fill="url(#sg)" opacity="${o}"/>`+ic+avP("M194 256C198 254.500 202 254.500 206 256L203.500 267H196.500Z",b[1]);
const kirli=(b,o)=>{const c=kar(b[1],"#50505C",.25),d=sakalYol(2),l=(y1,y2)=>`<linearGradient id="kg" gradientUnits="userSpaceOnUse" x1="0" y1="${y1}" x2="0" y2="${y2}"><stop offset="0" stop-color="${c}" stop-opacity="0"/><stop offset="1" stop-color="${c}"/></linearGradient>`;return l(178,236)+`<g clip-path="url(#f)"><g fill="none" stroke="url(#kg)"><path d="${d}" stroke-width="16" opacity="${o*.18}"/><path d="${d}" stroke-width="9" opacity="${o*.22}"/><path d="${d}" stroke-width="4" opacity="${o*.25}"/></g><path d="${d}${AGZ}" fill-rule="evenodd" fill="url(#kg)" opacity="${o}"/></g>`};
const FAV="M132 154C129 184 131 210 144 230 153 222 153 200 146 182 140 170 135 162 132 154Z";
const SAKAL=[["Yok",()=>""],["Hafif kirli",b=>kirli(b,.2)],["Kirli sakal",b=>kirli(b,.38)],
["Kısa sakal",b=>govdeS(b,sakalYol(2),iki(teller(yanTel(2),koyu(b[1],.45),.45)+teller(yanTel2(2),acik(b[0],.22),.4,2.2)))],
["Dolgun sakal",b=>govdeS(b,sakalYol(18,3),iki(teller(yanTel(18),koyu(b[1],.45),.5,3)+teller(yanTel2(18),acik(b[0],.22),.45,2.6)))],
["Uzun sakal",b=>{const d="M132 158C126 196 126 226 136 254 143 276 151 296 163 313 166 311 168 309 170 307 174 318 181 328 189 335 191 332 192 330 193 327 195 335 197 341 200 346 203 341 205 335 207 327 208 330 209 332 211 335 219 328 226 318 230 307 232 309 234 311 237 313 249 296 257 276 264 254 274 226 274 196 268 158"+ust_;
 return govdeS(b,d,iki(teller([[[134,190],[133,228],[152,282]],[[143,208],[143,250],[164,300]],[[155,220],[156,268],[178,318]],[[170,229],[170,276],[188,326]],[[186,268],[184,300],[197,336]]],koyu(b[1],.45),.5,3.4)+teller([[[138,200],[138,240],[157,288]],[[149,215],[150,260],[170,308]],[[163,226],[163,272],[184,320]],[[178,262],[177,296],[192,328]]],acik(b[0],.22),.45,2.8)))}],
["Keçi sakalı",b=>gecis("sg",b)+avP("M195 255.500C198 254.500 202 254.500 205 255.500L203.500 261H196.500ZM182 264C189 259.500 211 259.500 218 264 223 276 214 297 200 309 186 297 177 276 182 264Z","url(#sg)")+teller([[[186,269],[186,284],[198,302]],[[200,262],[201,284],[201,304]],[[214,269],[214,284],[204,301]]],koyu(b[1],.45),.5)+teller([[[192,267],[191,284],[200,302]],[[207,267],[208,283],[203,300]]],acik(b[0],.22),.45,2.2)],
["Top sakal",b=>{const d="M200 223C195 218 183 218 174 223 166 228 163 236 163 246 163 268 178 288 200 288S237 268 237 246C237 236 234 228 226 223 217 218 205 218 200 223Z";return govdeS(b,d,iki(teller([[[168,234],[163,258],[184,280]],[[176,228],[170,232],[167,242]],[[178,262],[184,272],[196,281]]],koyu(b[1],.45),.5)+teller([[[172,246],[172,264],[190,280]],[[194,226],[182,223],[173,229]]],acik(b[0],.22),.45,2.2)))}],
["Favori",b=>gecis("sg",b)+golgeS(FAV+"M268 154C271 184 269 210 256 230 247 222 247 200 254 182 260 170 265 162 268 154Z",b,.14)+iki(avP(FAV,"url(#sg)")+teller([[[134,170],[134,200],[145,222]],[[141,168],[142,196],[147,216]]],koyu(b[1],.45),.45)+teller([[[138,172],[138,200],[146,220]]],acik(b[0],.22),.45,2.2))],
["Çene altı",b=>{const d="M132 158C130 196 132 226 146 249 158 268 180 283 200 283S242 268 254 249C268 226 270 196 268 158 265 194 259 217 246 237 234 255 216 264 200 264S166 255 154 237C141 217 135 194 132 158Z";return gecis("sg",b)+golgeS(d,b,.16)+avP(d,"url(#sg)")+iki(teller([[[135,186],[137,222],[157,253]],[[149,242],[163,265],[192,277]]],koyu(b[1],.45),.45)+teller([[[138,200],[141,230],[162,256]],[[165,260],[178,271],[198,273]]],acik(b[0],.22),.4,2.2))}],
// sona eklendi (kayıtlı kodlar sıra tutar), ekranda kirli ile kısa sakalın arasında gösterilir: gec/avatar-yap.js SIRA
["Bir haftalık",b=>kirli(b,.5)+`<g clip-path="url(#f)" opacity=".62">${govdeS(b,sakalYol(0),iki(teller(yanTel(-2),koyu(b[1],.45),.55,2.2)+teller(yanTel2(-2),acik(b[0],.22),.4,1.8)))}</g>`]];
/* yarım bıyık çizilir, öbür yarısı aynası */
const biyikC=(b,d,k,a)=>gecis("bg",b)+iki(avP(d,"url(#bg)")+teller(k,koyu(b[1],.45),.5,2.2)+teller(a,acik(b[0],.25),.5,2));
const BIYIK=[["Yok",()=>""],["Klasik",b=>biyikC(b,"M200.500 225C195 220 185 219 178 223 171 227 167 234 162 240 174 243 190 242 200.500 236Z",[[[197,230],[184,228],[170,238]]],[[[194,226],[182,223],[173,231]]])],
["Pala",b=>biyikC(b,"M200.500 223C193 216 180 216 171 222 162 229 157 239 151 248 168 252 189 248 200.500 237Z",[[[197,230],[180,228],[160,246]],[[197,234],[186,236],[172,246]]],[[[194,224],[178,220],[164,234]],[[196,232],[182,231],[168,244]]])],
["İnce",b=>biyikC(b,"M198.500 228.500C191 226.500 182 228 172 236 182 235.500 191 234.500 198.500 232.500Z",[],[[[196,229.5],[187,229],[178,233]]])],
["Burma",b=>biyikC(b,"M200.500 224C192 217 180 218 171 225 165 231 161 239 154 239 147 239 146 231 150 226 141 231 140 244 150 249 166 254 188 246 200.500 236Z",[[[197,231],[180,230],[164,242]],[[164,242],[152,249],[147,238]]],[[[194,225],[179,221],[169,231]],[[196,233],[182,236],[166,246]]])],
["Badem",b=>biyikC(b,"M198.800 226.500C193 223.500 184 225 179 234.500 186 237.500 194 236.500 198.800 233Z",[[[196,232],[190,231],[184,235]]],[[[196,228],[190,226.5],[184,230]]])]];
/* ---------- KIYAFET: c ana renk, e ikinci renk; iki:1 ikinci rengi kullanır ---------- */
const GOV="M20 420C24 352 84 334 126 318L200 400 274 318C316 334 376 352 380 420Z",ICL="M126 314L176 420H224L274 314C250 346 150 346 126 314Z",GLG=k=>avP("M284 332C330 346 376 360 380 420L304 420Z",k,'opacity=".5"');
const ceket=(c,ic)=>avP(ICL,ic)+avP("M20 420C24 350 84 332 124 318L176 420ZM380 420C376 350 316 332 276 318L224 420Z",c)+GLG(koyu(c,.4));
const klapa=(c)=>avP("M124 318L98 338 122 358 112 368 176 420 180 406ZM276 318L302 338 278 358 288 368 224 420 220 406Z",acik(c,.14))+avS("M98 338L122 358 112 368 176 420M302 338L278 358 288 368 224 420",koyu(c,.45),2.4);
const gomlek=(c)=>avP("M20 420C24 352 84 334 130 318L200 362 270 318C316 334 376 352 380 420Z",c)+GLG(koyu(c,.35))+avP("M130 318L116 336 168 384 200 364ZM270 318L284 336 232 384 200 364Z",acik(c,.22))+avS("M116 336L168 384 200 364 232 384 284 336M200 368V420",koyu(c,.3),2.6)+avC(207,394,3.2,koyu(c,.45));
const BGR="M52 362C90 346 118 338 142 332 160 358 240 358 258 332 282 338 310 346 348 362M36 388C120 366 280 366 364 388M28 412C120 392 280 392 372 412";
const KIYAFET=[
["Tişört",c=>avTisort(c,koyu(c,.32),koyu(c,.22))],
["V yaka",c=>avP("M20 420C24 352 84 334 130 318L200 384 270 318C316 334 376 352 380 420Z",c)+GLG(koyu(c,.35))+avS("M130 318L200 384 270 318",koyu(c,.3),7)],
["Çizgili tişört",(c,e)=>avTisort(c,koyu(c,.25),e)+avS(BGR,e,9),1],
["Atlet",c=>avP("M104 420C108 380 118 346 138 316L158 312C164 364 236 364 242 312L262 316C282 346 292 380 296 420Z",c)+avS("M158 312C164 364 236 364 242 312",koyu(c,.3),5),0,1],
["Askılı",c=>avP("M84 420C92 388 112 374 136 366 158 380 180 382 200 376 220 382 242 380 264 366 288 374 308 388 316 420Z",c)+avS("M138 370L146 316M262 370L254 316",koyu(c,.15),6)+avS("M136 366C158 380 180 382 200 376 220 382 242 380 264 366",acik(c,.3),3),0,1],
["Omuz açık",c=>avP("M26 420C34 372 84 352 124 344 150 376 178 388 200 390 222 388 250 376 276 344 316 352 366 372 374 420Z",c)+avS("M124 344C150 376 178 388 200 390 222 388 250 376 276 344",acik(c,.3),9),0,1],
["Gömlek",c=>gomlek(c)],
["Kareli gömlek",(c,e)=>`<clipPath id="gm"><path d="M20 420C24 352 84 334 130 318L200 362 270 318C316 334 376 352 380 420Z"/></clipPath>`+gomlek(c)+`<g clip-path="url(#gm)">${avS("M60 330V420M100 320V420M140 380V420M260 380V420M300 320V420M340 330V420M20 358H122M278 358H380M20 392H380",e,10,'opacity=".55"')}${avS("M80 330V420M120 340V420M280 340V420M320 330V420M20 375H150M250 375H380",acik(e,.4),3,'opacity=".6"')}</g>`,1],
["Çiçekli gömlek",(c,e)=>gomlek(c)+[[58,378],[92,350],[104,402],[148,404],[252,404],[296,402],[312,352],[344,384]].map(([x,y])=>[0,72,144,216,288].map(a=>`<ellipse cx="${x}" cy="${y-8}" rx="5" ry="8" fill="${e}" transform="rotate(${a} ${x} ${y})"/>`).join("")+avC(x,y,4,acik(e,.6))).join(""),1],
["Boğazlı kazak",c=>avBogazli(c,koyu(c,.32))],
["Desenli kazak",(c,e)=>avTisort(c,koyu(c,.3),acik(c,.2))+avS("M40 382L64 362 88 382 112 362 136 382 160 368 184 384 200 372 216 384 240 368 264 382 288 362 312 382 336 362 360 382",e,8)+avS("M34 406H366",e,6,'stroke-dasharray="12 12"'),1],
["Kapüşonlu",(c)=>avP("M20 420C24 350 84 330 138 312 160 344 240 344 262 312 316 330 376 350 380 420Z",c)+GLG(koyu(c,.35))+avP("M138 306C120 322 124 348 146 358 180 372 220 372 254 358 276 348 280 322 262 306 240 342 160 342 138 306Z",acik(c,.16))+avS("M146 358C180 372 220 372 254 358",koyu(c,.3),3)+avS("M176 366L172 404M224 366L228 404",acik(c,.7),5)],
["Hırka",(c,e)=>avP(ICL,e)+avP("M20 420C24 350 84 332 124 316L172 420ZM380 420C376 350 316 332 276 316L228 420Z",c)+GLG(koyu(c,.35))+avS("M124 316L172 420M276 316L228 420",acik(c,.22),11)+avC(164,392,4,acik(c,.7)),1],
["Kot ceket",(c,e)=>ceket(c,e)+avP("M122 320L96 338 140 382 166 402ZM278 320L304 338 260 382 234 402Z",acik(c,.2))+avS("M96 338L140 382 166 402M304 338L260 382 234 402M72 372L62 420M328 372L338 420","#E9B96E",2.4,'stroke-dasharray="6 6"'),1],
["Deri ceket",(c,e)=>ceket(c,e)+klapa(c)+avC(112,346,3.4,"#D5D1DC")+avC(288,346,3.4,"#D5D1DC")+avS("M70 384L104 396M330 384L296 396","#B9B4C4",3.4),1],
["Blazer",(c,e)=>ceket(c,e)+klapa(c)+avP("M306 376L330 370 332 380 308 387Z",e),1],
["Takım, kravat",(c,e)=>ceket(c,"#FBF8F3")+avP("M150 322L136 334 176 372 200 352ZM250 322L264 334 224 372 200 352Z","#fff")+avS("M136 334L176 372 200 352 224 372 264 334","#CFC8C0",2.4)+avP("M190 354H210L214 370 206 376H194L186 370Z",koyu(e,.15))+avP("M194 376H206L220 420H180Z",e)+klapa(c),1],
["Smokin, papyon",(c,e)=>ceket(c,"#FBF8F3")+klapa(c)+avP("M200 348L160 328C154 344 154 360 160 374L200 355 240 374C246 360 246 344 240 328Z",e)+`<rect x="190" y="340" width="20" height="22" rx="5" fill="${koyu(e,.3)}"/>`,1],
["Trençkot",(c)=>avP("M20 420C28 356 88 338 134 322L200 392 266 322C312 338 372 356 380 420Z",c)+avP("M134 318L108 340 152 402 200 392ZM266 318L292 340 248 402 200 392Z",acik(c,.16))+avS("M108 340L152 402 200 392 248 402 292 340",koyu(c,.3),2.6)+GLG(koyu(c,.35))+avC(170,412,4,koyu(c,.5))+avC(230,412,4,koyu(c,.5))],
["Kürklü parka",(c,e)=>avP("M20 420C24 346 84 326 130 308 160 340 240 340 270 308 316 326 376 346 380 420Z",c)+GLG(koyu(c,.4))+avP("M126 300C112 318 118 342 142 352 180 368 220 368 258 352 282 342 288 318 274 300 240 334 160 334 126 300Z",e)+avS("M138 324C146 334 160 342 176 346M224 346C240 342 254 334 262 324M192 350C198 351 204 351 210 350",koyu(e,.25),4)+avS("M200 366V420",acik(c,.35),4),1],
["Salopet",(c,e)=>avTisort(e,koyu(e,.25),koyu(e,.15))+avP("M140 420V384H260V420Z",c)+avS("M146 388L112 326M254 388L288 326",c,15)+avC(148,390,6,"#F0C36B")+avC(252,390,6,"#F0C36B")+avS("M140 384H260",acik(c,.25),3),1],
["Forma",(c,e)=>`<clipPath id="fr"><path d="M20 420C24 352 84 334 136 318 150 352 250 352 264 318 316 334 376 352 380 420Z"/></clipPath>`+avTisort(c,koyu(c,.2),e)+`<g clip-path="url(#fr)">${[52,108,164,220,276,332].map(x=>`<rect x="${x}" y="310" width="28" height="120" fill="${e}"/>`).join("")}</g>`+avS("M136 318C150 352 250 352 264 318",koyu(c,.3),8),1]];
/* ---------- ŞAPKA: [ad, çiz, kesim y] kesim: saçın şapkadan taşmaması için üstü kırpılır ---------- */
const cicek=(x,y,r,c)=>[0,72,144,216,288].map(a=>`<ellipse cx="${x}" cy="${y-r*.62}" rx="${r*.42}" ry="${r*.62}" fill="${c}" transform="rotate(${a} ${x} ${y})"/>`).join("")+avC(x,y,r*.32,"#F7D06A");
const SAPKA=[["Yok",()=>""],
["Bere",c=>avP("M126 122C122 62 158 32 200 32S278 62 274 122Z",c)+avP("M236 40C264 54 276 84 274 122L246 122C250 90 246 62 236 40Z",koyu(c,.35),'opacity=".7"')+avS("M152 60C142 78 138 96 138 112M176 44C168 66 166 90 166 112M200 36V112M224 44C232 66 234 90 234 112",koyu(c,.35),3.5,'opacity=".6"')+`<rect x="116" y="106" width="168" height="38" rx="17" fill="${acik(c,.16)}"/>`+avS("M136 114V136M156 114V137M176 114V138M196 114V138M216 114V138M236 114V137M256 114V136",koyu(c,.25),3.5,'opacity=".6"'),126],
["Ponponlu bere",c=>SAPKA[1][1](c)+avC(200,24,21,"#F6EADB")+avS("M188 18C193 11 202 9 209 13","#fff",4),126],
["Kep",c=>avP("M124 126C116 60 156 32 200 32S284 60 276 126C240 112 160 112 124 126Z",c)+avS("M200 32V112M164 42C154 66 152 92 154 116M236 42C246 66 248 92 246 116",koyu(c,.3),2.6,'opacity=".6"')+avC(200,33,6,koyu(c,.25))+avP("M118 126C150 102 250 102 282 126 300 136 316 148 308 154 268 132 132 132 92 154 84 148 100 136 118 126Z",koyu(c,.22))+avS("M104 144C150 120 250 120 296 144",acik(c,.25),2.4,'opacity=".6"'),122],
["Kasket",c=>boya(KA("e15").ust,["#8E6E52","#5E4632","#3E2C1F"],uclu(c)),122],
["Fötr",c=>boya(KA("k16").ust.split("#C8323E").join("@@"),["#5D4260","#2B1B2E","#160B18"],uclu(c)).split("@@").join("#C8323E"),128],
["Hasır şapka",c=>boya(KA("k16").ust.split("#C8323E").join("@@"),["#5D4260","#2B1B2E","#160B18"],["#F3DCA4","#DDB96E","#A9813C"]).split("@@").join(c),128],
["Bandana",c=>avP("M127 130C120 74 154 42 200 42S280 74 273 130C236 106 164 106 127 130Z",c)+avP("M268 122C288 122 306 132 312 148 296 150 282 144 270 134 284 148 288 164 284 176 270 166 262 148 262 130Z",koyu(c,.2))+[[160,70],[200,60],[240,70],[146,98],[180,90],[220,90],[254,98]].map(([x,y])=>avC(x,y,5,acik(c,.75))).join(""),116],
["Saç bandı",c=>avS("M131 132C148 88 252 88 269 132",c,15)+avS("M140 116C160 86 240 86 260 116",acik(c,.35),3,'opacity=".6"')],
["Fiyonk",c=>avP("M250 62C230 40 212 40 214 62 212 86 232 84 250 66 262 88 284 92 288 72 288 48 268 42 250 62Z",c)+avC(250,65,9,koyu(c,.25))],
["Çiçek tacı",c=>avS("M134 124C150 74 250 74 266 124","#4F8A5C",7)+[[136,118,15],[154,94,17],[178,79,18],[204,74,19],[230,80,18],[250,95,17],[265,118,15]].map(([x,y,r],i)=>cicek(x,y,r,i%2?acik(c,.55):c)).join("")],
["Altın taç",c=>avP("M150 84L140 34 172 58 200 20 228 58 260 34 250 84C220 74 180 74 150 84Z","#E9B84C")+avS("M150 84C180 74 220 74 250 84","#FFE7A3",5)+avC(200,62,7,c)+avC(168,68,5,c)+avC(232,68,5,c)+avC(140,34,5,"#FFE7A3")+avC(200,20,6,"#FFE7A3")+avC(260,34,5,"#FFE7A3")],
["Kulaklık",c=>avS("M122 176C106 66 156 28 200 28S294 66 278 176",koyu(c,.1),15)+avS("M126 140C124 74 164 36 200 36",acik(c,.5),4,'opacity=".8"')+[[100,c],[264,koyu(c,.2)]].map(([x,r])=>`<rect x="${x}" y="158" width="36" height="58" rx="17" fill="${r}"/>`).join("")+`<rect x="106" y="167" width="9" height="40" rx="4.500" fill="${acik(c,.5)}"/>`]];
/* ---------- GÖZLÜK / KÜPE / KOLYE ---------- */
const SAPI=(c,w=4.5)=>avS("M143 176L129 171M257 176L271 171",c,w),PAR=avS("M152 172C156 167 162 164 167 164M215 172C219 167 225 164 230 164","#fff",3,'opacity=".55"');
const GOZLUK=[["Yok",()=>""],["Yuvarlak",c=>`<g fill="#fff" fill-opacity=".07" stroke="${c}" stroke-width="4.5"><circle cx="168" cy="181" r="25"/><circle cx="232" cy="181" r="25"/></g>`+avS("M193 178C197 174 203 174 207 178",c,4.5)+SAPI(c)+PAR],
["Köşeli",c=>`<g fill="#fff" fill-opacity=".07" stroke="${c}" stroke-width="5.5"><rect x="141" y="162" width="53" height="40" rx="12"/><rect x="206" y="162" width="53" height="40" rx="12"/></g>`+avS("M194 176C198 172 202 172 206 176",c,5.5)+SAPI(c,5.5)+PAR],
["Kedi gözü",c=>{const p="M137 161C154 163 180 163 193 169 195 191 187 205 168 205S142 192 137 161Z";return [p].map(d=>`<path d="${d}" fill="#fff" fill-opacity=".07" stroke="${c}" stroke-width="5.5" stroke-linejoin="round"/>`).join("")+ayna(`<path d="${p}" fill="#fff" fill-opacity=".07" stroke="${c}" stroke-width="5.5" stroke-linejoin="round"/>`)+avS("M193 173C197 170 203 170 207 173",c,5)+PAR}],
["Yarım çerçeve",c=>avS("M142 168C156 162 182 162 194 168M206 168C218 162 244 162 258 168M194 172C198 169 202 169 206 172",c,6)+avS("M142 170C142 194 152 204 168 204S194 194 194 170M206 170C206 194 216 204 232 204S258 194 258 170",c,1.8,'opacity=".7"')+SAPI(c)+PAR],
["Güneş gözlüğü",c=>{const p="M138 163C156 161 180 163 195 170 195 196 185 207 168 207S140 195 138 163Z",g=avP(p,"#17121C",`stroke="${c}" stroke-width="4"`)+avP("M150 172L166 171 154 194C150 188 149 180 150 172Z","#fff",'opacity=".26"');return g+ayna(avP(p,"#17121C",`stroke="${c}" stroke-width="4"`))+avP("M218 172L230 171 220 194C216 188 216 180 218 172Z","#fff",'opacity=".26"')+avS("M193 174C197 171 203 171 207 174",c,5)+SAPI(c,5)}],
["Renkli cam",c=>{const p="M140 166C156 160 180 160 195 167 196 190 186 206 168 206 150 206 140 190 140 166Z",q=`<linearGradient id="gc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4B2A55" stop-opacity=".95"/><stop offset=".55" stop-color="#C8503F" stop-opacity=".82"/><stop offset="1" stop-color="#F3A04C" stop-opacity=".7"/></linearGradient>`;return q+avP(p,"url(#gc)")+ayna(avP(p,"url(#gc)"))+avS("M140 166C156 160 180 160 195 167M205 167C220 160 244 160 260 166M194 172C198 169 202 169 206 172",c,4)+SAPI(c,4)}],
["Kalpli",c=>{const p="M168 172C160 156 138 160 139 178 140 194 158 202 168 211 178 202 196 194 197 178 198 160 176 156 168 172Z",x=avP(p,"#E8505B",`stroke="${c}" stroke-width="4" fill-opacity=".82"`);return x+ayna(x)+avS("M196 176H204",c,5)+avS("M150 174C152 170 156 169 159 170M214 174C216 170 220 169 223 170","#fff",3,'opacity=".7"')}],
["Balo maskesi",c=>`<path fill="${c}" fill-rule="evenodd" d="M200 164C186 148 156 140 122 142 126 176 138 206 168 206 186 206 194 200 200 192 206 200 214 206 232 206 262 206 274 176 278 142 244 140 214 148 200 164ZM149 184C157 166 179 166 189 182 179 195 159 195 149 184ZM251 184C243 166 221 166 211 182 221 195 241 195 251 184Z"/>`+avS("M130 150C156 148 184 156 200 172 216 156 244 148 270 150",acik(c,.45),2.6,'opacity=".8"')+avC(200,168,5,"#C22F41")]];
/* Küpe kulak memesinden asılır (meme ucu x 130 ve 270, y 204). Halka hafif yandan görünür, ışık sol üstten gelir. */
const ikiz=f=>f(130,1)+f(270,-1);
const maden=(c)=>[acik(c,.55),c,koyu(c,.38)];
const mdn=c=>`<linearGradient id="mg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${acik(c,.75)}"/><stop offset=".3" stop-color="${c}"/><stop offset=".55" stop-color="${koyu(c,.45)}"/><stop offset=".75" stop-color="${acik(c,.35)}"/><stop offset="1" stop-color="${koyu(c,.3)}"/></linearGradient>`;
const golgeK=(x,y,rx,ry)=>`<ellipse cx="${x+.8}" cy="${y+1.6}" rx="${rx}" ry="${ry}" fill="#3A140C" opacity=".28"/>`;
/* halka: önü memedeki delikten çıkar, altından dolanır, arkası memenin kenarında kaybolur (uç, kenar çizgisinin altında biter) */
const halka=(x,y,rx,ry,w,c)=>{const m=maden(c),s=x<200?1:-1,al=y+ry*2,sx=Math.min(rx*.78,6.4),sy=rx>8?211.4:212.8,
 on=`M${x} ${y+5}C${x-s*rx*1.05} ${y+4.5} ${x-s*rx*1.28} ${al} ${x} ${al}`,ar=`M${x} ${al}C${x+s*rx*1.02} ${al} ${x+s*(rx*1.02+sx*.25)} ${sy+(al-sy)*.42} ${x+s*sx} ${sy}`,ciz=(d,k,g,o)=>`<path d="${d}" fill="none" stroke="${k}" stroke-width="${g}"${o||""}/>`;
 return ciz(ar,"#3A140C",w,' opacity=".2" transform="translate(1 1.500)"')+ciz(ar,koyu(c,.6),w+.8,' stroke-linecap="butt"')+ciz(ar,m[2],w,' stroke-linecap="butt"')+ciz(ar,acik(c,.1),w*.4,' stroke-linecap="butt" opacity=".7"')+
  ciz(on,koyu(c,.55),w+.8)+ciz(on,c,w)+ciz(`M${x-s*rx*.5} ${y+6.5}C${x-s*rx*1.02} ${y+ry*.85} ${x-s*rx*.95} ${y+ry*1.5} ${x-s*rx*.5} ${y+ry*1.86}`,m[0],+(w*.4).toFixed(1))+avC(x+s*.3,y+4.9,+(w*.3).toFixed(1),koyu(c,.65))};
const top=(x,y,r,c)=>{const m=maden(c);return avC(x,y,r+.35,koyu(c,.55))+avC(x,y,r,m[2])+avC(x-r*.14,y-r*.16,r*.8,m[1])+avC(x-r*.34,y-r*.38,r*.34,"#fff",.9)};
const inci=(x,y,r)=>avC(x,y+.5,r+.6,"#B9A893")+avC(x,y,r,"#F6EBDC")+avC(x-r*.15,y-r*.15,r*.7,"#FFFAF1")+avC(x-r*.35,y-r*.4,r*.26,"#fff");
const tas=(x,y,r,a,b,w)=>avP(`M${x-r} ${y}L${x-r*.5} ${y-r*.87} ${x+r*.5} ${y-r*.87} ${x+r} ${y} ${x+r*.5} ${y+r*.87} ${x-r*.5} ${y+r*.87}Z`,a)+avP(`M${x-r} ${y}L${x-r*.5} ${y-r*.87} ${x} ${y} ${x-r*.5} ${y+r*.87}ZM${x+r*.5} ${y-r*.87}L${x+r} ${y} ${x} ${y}Z`,b)+avP(`M${x-r*.5} ${y-r*.87}L${x+r*.1} ${y-r*.87} ${x-r*.25} ${y-r*.15}Z`,w);
const asagi=h=>`<g transform="translate(0 3)">${h}</g>`;
const KUPE=[["Yok",()=>""],["İnci",()=>ikiz(x=>golgeK(x,207,4,3.6)+inci(x,206.5,4))],["Küçük halka",c=>ikiz(x=>halka(x,201,5.6,10.5,1.9,c))],["Büyük halka",c=>ikiz(x=>halka(x,201,13,20,1.9,c))],
["Tek taş",c=>ikiz(x=>mdn(c)+golgeK(x,206.5,4.4,4.2)+avC(x,206.5,4.5,koyu(c,.5))+avC(x,206.5,4.1,"url(#mg)")+tas(x,206.5,3.3,"#CFE6F4","#8DB9D6","#fff")+avC(x+1.3,205.2,.6,"#fff"))],
["Sallantılı",c=>asagi(ikiz(x=>{const m=maden(c);return top(x,203,2.8,c)+avS(`M${x} 206V213`,m[2],1.6)+avP(`M${x} 211C${x+2} 219 ${x+7.5} 224 ${x+7.5} 231A7.5 7.5 0 0 1 ${x-7.5} 231C${x-7.5} 224 ${x-2} 219 ${x} 211Z`,m[1],`stroke="${m[2]}" stroke-width="1.2"`)+avS(`M${x-4} 231C${x-4} 227 ${x-2} 223 ${x-.8} 220`,m[0],1.8)+avP(`M${x+1.5} 237C${x+5.5} 236 ${x+6.5} 232 ${x+6} 228 ${x+8} 235 ${x+5} 238 ${x+1.5} 237Z`,m[2],'opacity=".6"')}))],
["Püskül",c=>asagi(ikiz((x,y)=>{const m=maden(c);return top(x,203,2.8,c)+avP(`M${x-3.4} 207H${x+3.4}L${x+4.4} 213H${x-4.4}Z`,m[1],`stroke="${m[2]}" stroke-width=".8"`)+[-4,-2.7,-1.3,0,1.3,2.7,4].map((d,i)=>avS(`M${x+d*.9} 213C${x+d*1.1} 222 ${x+d*1.5} 232 ${x+d*1.35} ${243-Math.abs(d)*.7}`,m[i%3],1.5)).join("")}))],
["Tek kulakta halka",c=>halka(270,201,5.8,11,2,c)],["Üçlü piercing",c=>top(130,207,1.9,c)+top(123.6,198.5,1.6,c)+top(120.4,189.5,1.5,c)+top(270,207,1.9,c)],
// 1 Ocak 2027, sona eklendi (kayıtlı kodlar sıra tutar). İlk altısı erkekte, sonraki altısı kadında öne alınır: gec/avatar-yap.js SIRA
["Siyah taş",c=>ikiz(x=>mdn(c)+golgeK(x,206.5,4.2,4)+avC(x,206.5,4.3,koyu(c,.5))+avC(x,206.5,3.9,"url(#mg)")+tas(x,206.5,3.1,"#1B1720","#08060B","#8A8598"))],
["Kalın halka",c=>ikiz(x=>halka(x,201,5,9.5,3.1,c))],
["Tünel",c=>ikiz(x=>mdn(c)+golgeK(x,206,4.9,4.8)+avC(x,206,5,koyu(c,.5))+avC(x,206,4.6,"url(#mg)")+avC(x,206,3.1,"#08060B")+avS(`M${x-2} 208.300C${x-.8} 209.300 ${x+1.4} 209 ${x+2.4} 207.400`,acik(c,.2),.6,'opacity=".6"'))],
["Zincirli",c=>{const m=maden(c);return mdn(c)+top(130,206.5,1.9,c)+top(270,206,1.8,c)+`<defs><g id="zh"><ellipse rx="1.5" ry="2.3" fill="none" stroke="${koyu(c,.5)}" stroke-width="1.3"/><ellipse rx="1.5" ry="2.3" fill="none" stroke="${m[0]}" stroke-width=".7"/></g></defs>`+[210,213.4,216.8,220.2,223.6].map((y,i)=>i%2?avS(`M270 ${y-2}V${y+2}`,koyu(c,.5),1.5)+avS(`M269.800 ${y-1.6}V${y+1.6}`,m[1],.8):`<use href="#zh" transform="translate(270 ${y})"/>`).join("")+`<rect x="268.300" y="225.600" width="3.400" height="9" rx=".9" fill="url(#mg)" stroke="${koyu(c,.55)}" stroke-width=".5"/>`}],
["Çubuk",c=>ikiz(x=>mdn(c)+`<rect x="${x-.4}" y="206" width="2.6" height="15" rx="1" fill="#3A140C" opacity=".25"/><rect x="${x-1.5}" y="205" width="3" height="15" rx="1.100" fill="${koyu(c,.5)}"/><rect x="${x-1.15}" y="205.300" width="2.3" height="14.400" rx=".8" fill="url(#mg)"/>`)],
["Çivi",c=>ikiz(x=>mdn(c)+golgeK(x,207,3,3)+avP(`M${x-2.800} 205.500C${x-2.800} 203 ${x+2.800} 203 ${x+2.800} 205.500L${x+.5} 217.500H${x-.5}Z`,"url(#mg)",`stroke="${koyu(c,.55)}" stroke-width=".6"`))],
["Çiçek",c=>asagi(ikiz(x=>{const m=maden(c);return [0,72,144,216,288].map(a=>`<ellipse cx="${x}" cy="198.300" rx="3.1" ry="4.100" fill="#FFF6F2" stroke="#E3B9B0" stroke-width=".8" transform="rotate(${a} ${x} 203.500)"/>`).join("")+avC(x,203.5,2.5,m[2])+avC(x,203.5,1.9,m[1])}))],
["Yıldız",c=>asagi(ikiz(x=>{const m=maden(c),y=204,n=(r,a)=>`${(x+r*Math.sin(a*Math.PI/5)).toFixed(1)} ${(y-r*Math.cos(a*Math.PI/5)).toFixed(1)}`;return avP("M"+[...Array(10)].map((_,i)=>n(i%2?3.3:7.4,i)).join("L")+"Z",m[1],`stroke="${m[2]}" stroke-width="1.100" stroke-linejoin="round"`)+avP(`M${x} ${y}L${n(7.4,0)} ${n(3.3,9)}ZM${x} ${y}L${n(7.4,8)} ${n(3.3,7)}Z`,m[0])+avP(`M${x} ${y}L${n(7.4,4)} ${n(3.3,3)}ZM${x} ${y}L${n(7.4,2)} ${n(3.3,1)}Z`,m[2],'opacity=".45"')}))],
["Kelebek",c=>asagi(ikiz((x)=>{const m=maden(c),k=`<path d="M${x} 205C${x-2} 198 ${x-9} 196 ${x-9.5} 200.500 ${x-9.7} 204 ${x-5} 206 ${x} 205.500ZM${x} 205.500C${x-5} 206 ${x-7.5} 209 ${x-6} 212 ${x-3.5} 214 ${x-.6} 210 ${x} 206Z" fill="${m[1]}" stroke="${m[2]}" stroke-width="1"/><path d="M${x-7} 200.500C${x-5} 200 ${x-3} 201.500 ${x-2} 203.300" stroke="${m[0]}" stroke-width="1.100" fill="none"/>`;return k+`<g transform="translate(${2*x} 0) scale(-1 1)">${k}</g>`+avS(`M${x} 202V210`,m[2],1.6)}))],
["Sallantılı inci",c=>asagi(ikiz(x=>{const m=maden(c);return top(x,203,2.6,c)+avS(`M${x} 206V218`,m[2],1.7)+avS(`M${x} 206V218`,m[0],.7)+avP(`M${x-2.800} 220C${x-2.800} 216.500 ${x+2.800} 216.500 ${x+2.800} 220Z`,m[1],`stroke="${m[2]}" stroke-width=".8"`)+inci(x,225.5,6)}))],
["Taşlı halka",c=>ikiz(x=>halka(x,201,8.5,15,2.3,c)+[.5,.68,.86,1].map(a=>{const s=x<200?1:-1,X=x-s*7.9*Math.sin(a*Math.PI),Y=216-14.800*Math.cos(a*Math.PI);return tas(+X.toFixed(1),+Y.toFixed(1),1.700,"#DDF0FB","#9CC6E0","#fff")}).join(""))],
["Uzun zincir",c=>asagi(ikiz((x,y)=>{const m=maden(c);return top(x,203,2.6,c)+[[-4,233],[0,247],[4,239]].map(([d,u],i)=>avS(`M${x} 206C${x+d*.5} 212 ${x+d} 218 ${x+d} ${u}`,m[2],1.5)+avS(`M${x} 206C${x+d*.5} 212 ${x+d} 218 ${x+d} ${u}`,m[i%2],.8)+avC(x+d,u+1.5,2.3,m[2])+avC(x+d,u+1.500,1.700,m[1])+avC(x+d-.5,u+1,.6,"#fff")).join("")}))]];
/* Kolye boynun yan çizgisinden çıkar, ense tarafına döner. o: {t ten, f kadın mı, g yakası kapalı kıyafet mi (kolye kumaşın üstüne iner)} */
function kyol(o,der){const [x,y]=o.g?[139,324]:o.f?[159,313]:[147,313],d=der+(o.g?14:0),w=200-x;return{x,y,d,yol:`M${x} ${y}C${x+w*.3} ${y+(d-y)*.72} ${200-w*.36} ${d} 200 ${d}S${200+w*.7} ${y+(d-y)*.72} ${400-x} ${y}`,
 nok:n=>Array.from({length:n},(_,i)=>{const u=i/(n-1),a=u<.5?u*2:2-u*2,k=1-a,X=k*k*k*x+3*k*k*a*(x+w*.3)+3*k*a*a*(200-w*.36)+a*a*a*200,Y=k*k*k*y+3*k*k*a*(y+(d-y)*.72)+3*k*a*a*d+a*a*a*d;return[u<.5?X:400-X,Y]})}}
const kgolge=(p,o,w)=>`<path d="${p.yol}" fill="none" stroke="#2A120C" stroke-width="${w}" opacity=".2" transform="translate(1 3)"/>`;
const zincir=(p,o,c,w,ara)=>{const m=maden(c);return kgolge(p,o,w+1)+`<path d="${p.yol}" fill="none" stroke="${m[2]}" stroke-width="${w}"/><path d="${p.yol}" fill="none" stroke="${m[1]}" stroke-width="${w*.72}" stroke-dasharray="${ara}" stroke-linecap="butt"/><path d="${p.yol}" fill="none" stroke="${m[0]}" stroke-width="${w*.3}" stroke-dasharray="${ara}" stroke-linecap="butt"/>`};
const KOLYE=[["Yok",()=>""],["İnce zincir",(c,o)=>zincir(kyol(o,352),o,c,2.6,"3.2 1.5")],
["Madalyon",(c,o)=>{const p=kyol(o,354),m=maden(c),y=p.d+12;return zincir(p,o,c,2.3,"3 1.4")+avC(201,y+2.500,10.5,"#2A120C",.2)+avC(200,p.d+1.5,2.4,m[2])+avC(200,y,10.4,m[2])+avC(200,y,9.4,m[1])+`<circle cx="200" cy="${y}" r="6.4" fill="none" stroke="${m[2]}" stroke-width="1.2"/>`+avP(`M200 ${y-4}L201.300 ${y-1.2} 204 ${y} 201.300 ${y+1.2} 200 ${y+4} 198.700 ${y+1.2} 196 ${y} 198.700 ${y-1.2}Z`,m[0])+avS(`M193.500 ${y-3.5}C194.600 ${y-6} 197 ${y-7.4} 199.500 ${y-7.6}`,m[0],1.6)}],
["Kalın zincir",(c,o)=>{const p=kyol(o,366),m=maden(c),l=p.nok(25),hal=(id,a)=>`<g id="${id}"><ellipse rx="5" ry="${a}" fill="${a<3?m[2]:"none"}" stroke="${m[2]}" stroke-width="3.4"/><ellipse rx="5" ry="${a}" fill="none" stroke="${m[1]}" stroke-width="2.2"/><path d="M-3.5 -${a}H2" stroke="${m[0]}" stroke-width="1.1"/></g>`;
 return kgolge(p,o,8)+`<defs>${hal("za",3.8)}${hal("zb",2.1)}</defs>`+l.map(([x,y],i)=>{if(!i||i===24)return"";const q=l[i+1],r=l[i-1];return `<use href="#${i%2?"zb":"za"}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(Math.atan2(q[1]-r[1],q[0]-r[0])*57.3).toFixed(0)})"/>`}).join("")}],
["İnciler",(c,o)=>{const p=kyol(o,346);return kgolge(p,o,9)+p.nok(19).map(([x,y],i)=>(!i||i===18)?"":inci(+x.toFixed(1),+y.toFixed(1),+(3.5+1.7*Math.sin(i/18*Math.PI)).toFixed(1))).join("")}],
["Tasma",(c,o)=>{const a=o.f?170.5:160.5,y=o.f?291:288,d=`M${a} ${y}C${a+12} ${y+13} ${388-a} ${y+13} ${400-a} ${y-1}`;return `<path d="${d}" fill="none" stroke-linecap="butt" stroke="#2A120C" stroke-width="9" opacity=".18" transform="translate(0 3)"/><path d="${d}" fill="none" stroke-linecap="butt" stroke="${koyu(c,.35)}" stroke-width="9.5"/><path d="${d}" fill="none" stroke-linecap="butt" stroke="${c}" stroke-width="7.4"/><path d="${d}" fill="none" stroke-linecap="butt" stroke="${acik(c,.4)}" stroke-width="1.4" transform="translate(0 -2.200)" opacity=".7"/>`+`<circle cx="200" cy="${y+16}" r="4.600" fill="none" stroke-linecap="butt" stroke="#9AA0AC" stroke-width="2.2"/>`+top(200,y+10,2.4,"#D9DCE4")}],
["Kalp",(c,o)=>{const p=kyol(o,354),m=maden(c),y=p.d+3,h=`M200 ${y+4}C196 ${y-3} 186 ${y-1} 187.500 ${y+8} 189 ${y+15} 196 ${y+18} 200 ${y+24} 204 ${y+18} 211 ${y+15} 212.500 ${y+8} 214 ${y-1} 204 ${y-3} 200 ${y+4}Z`;return zincir(p,o,c,2.3,"3 1.4")+`<path d="${h}" fill="#2A120C" opacity=".2" transform="translate(1 3)"/>`+avP(h,m[1],`stroke="${m[2]}" stroke-width="1.3"`)+avS(`M190.500 ${y+7}C190.500 ${y+3.5} 192.500 ${y+2} 195 ${y+2.5}`,m[0],1.9)+avP(`M200 ${y+24}C204 ${y+18} 211 ${y+15} 212.500 ${y+8} 210 ${y+13} 204 ${y+14} 200 ${y+24}Z`,m[2],'opacity=".5"')+avC(200,p.d+1,2.2,m[2])}]];
/* ---------- ARKA PLAN ---------- */
const SAHNE=[["Düz",()=>""],["Kadife perde",c=>avPerde(acik(c,.14),koyu(c,.6))],["Yıldızlı gece",()=>avYildiz(46,"#fff",11)],
["Ay ve dağlar",c=>avC(306,86,36,"#FFF1CF",.95)+avC(292,76,32,c,.55)+avYildiz(20,"#fff",7)+avP("M0 262L70 176 120 226 190 150 262 232 318 186 400 262V400H0Z",koyu(c,.5))+avP("M0 320L90 250 170 306 270 246 400 320V400H0Z",koyu(c,.68))],
["Gün batımı",c=>avC(300,140,70,"#FFE7A3",.95)+avP("M0 286C80 272 150 292 220 280S350 284 400 274V400H0Z",koyu(c,.45),'opacity=".75"')+avS("M250 306H350M270 324H336","#FFE7A3",5,'opacity=".6"')],
["Sahne ışığı",c=>avP("M60 0H110L210 400H-60Z","#FFF3D0",'opacity=".2"')+avP("M290 0H340L460 400H190Z","#FFF3D0",'opacity=".2"')+avC(85,0,22,"#FFF3D0",.8)+avC(315,0,22,"#FFF3D0",.8)],
["Işık topları",()=>[[310,110,42],[70,90,30],[346,230,24],[40,240,46],[350,40,18],[120,36,16]].map(([x,y,r])=>avC(x,y,r,"#FFE3A8",.38)).join("")],
["Neon",c=>avS("M20 90H90M310 70H390M330 96H372M8 260H60",acik(c,.65),7,'opacity=".8"')+avS("M40 114H76M340 250H396M14 190H44","#FF9AE8",7,'opacity=".75"')],
["Yapraklı",()=>["M330 60C370 80 380 130 350 170 324 140 316 100 330 60Z","M50 230C16 220 0 180 14 140 46 156 62 194 50 230Z","M60 90C40 60 52 24 84 10 96 44 88 74 60 90Z","M372 250C340 232 332 196 346 170 378 186 388 220 372 250Z"].map((d,i)=>avP(d,i%2?"#4F9468":"#3F8059",'opacity=".85"')).join("")],
["Kar",()=>avYildiz(70,"#fff",31)],
["Yağmur",()=>{let h="";for(let i=0;i<34;i++){const x=i*67%410,y=i*113%380;h+=`M${x} ${y}l-7 24`}return avS(h,"#fff",2.6,'opacity=".42"')}],
["Kalpler",()=>[[60,80,1],[336,70,1.3],[40,210,.8],[362,196,.9],[120,30,.7],[280,26,.6]].map(([x,y,k])=>`<g transform="translate(${x} ${y}) scale(${k})">${avP("M0 8C-8 -12 -30 -4 -24 12 -20 24 -6 30 0 40 6 30 20 24 24 12 30 -4 8 -12 0 8Z","#fff",'opacity=".45"')}</g>`).join("")]];
/* ---------- POZLAR (1 Ocak 2027, ikinci çizim) ----------
   El boyu yüze göre ölçülü (çeneden kaşa kadar). Parmak uca doğru incelir, gölgesi, boğum çizgisi ve tırnağı vardır; kol bileğe doğru daralır.
   E: {t ten, c kıyafet rengi, k kısa kollu mu, n tırnak rengi, f kadın mı} */
const yumusak=p=>{const o=(a,b)=>`${((a[0]+b[0])/2).toFixed(1)} ${((a[1]+b[1])/2).toFixed(1)}`;let d="M"+o(p[p.length-1],p[0]);p.forEach((a,i)=>d+=`Q${a[0].toFixed(1)} ${a[1].toFixed(1)} ${o(a,p[(i+1)%p.length])}`);return d+"Z"};
const cizgi=E=>kar(E.t[1],E.t[2],.95);
/* uzuv: a-b-c eğrisi boyunca w0'dan w1'e incelen şekil. u: 1 ucu yuvarlak */
function uzuv([a,b,c],w0,w1,uc,N=4){const S=[],G=[],O=[];for(let i=0;i<=N;i++){const t=i/N,k=1-t,x=k*k*a[0]+2*k*t*b[0]+t*t*c[0],y=k*k*a[1]+2*k*t*b[1]+t*t*c[1];let dx=2*k*(b[0]-a[0])+2*t*(c[0]-b[0]),dy=2*k*(b[1]-a[1])+2*t*(c[1]-b[1]);const n=Math.hypot(dx,dy)||1;dx/=n;dy/=n;const r=(w0+(w1-w0)*t)/2;O.push([x,y,dx,dy,r]);S.push([x+dy*r,y-dx*r]);G.push([x-dy*r,y+dx*r])}
 const [x,y,dx,dy,r]=O[N],tip=uc?[[x+dy*r*.8+dx*r*.75,y-dx*r*.8+dy*r*.75],[x+dx*r*1.15,y+dy*r*1.15],[x-dy*r*.8+dx*r*.75,y+dx*r*.8+dy*r*.75]]:[];
 return{d:yumusak([...S,...tip,...G.slice().reverse()]),O,S,G,tip}}
function par(E,P,w0,w1,o={}){const f=E.f?.9:1,z=uzuv(P,w0*f,w1*f,1),[x,y,dx,dy,r]=z.O[z.O.length-1],sag=z.O.reduce((t,q)=>t+(q[3]-q[2]*.5),0)>0?z.S:z.G;
 // gölge: ışığın ters yanında parmak boyunca tek çizgi
 const gn=i=>[z.O[i][0]*.5+sag[i][0]*.5,z.O[i][1]*.5+sag[i][1]*.5],[ga,go,gc]=[gn(0),z.O.length%2?gn(z.O.length>>1):gn(2).map((v,i)=>(v+gn(3)[i])/2),gn(z.O.length-1)];
 return avP(z.d,E.t[1],`stroke="${cizgi(E)}" stroke-width="1.700" stroke-linejoin="round"`)+avS(`M${ga.map(v=>v.toFixed(0)).join(" ")}Q${go.map((v,i)=>(2*v-(ga[i]+gc[i])/2).toFixed(1)).join(" ")} ${gc.map(v=>v.toFixed(0)).join(" ")}`,E.t[2],+(w1*.42).toFixed(1),'opacity=".3"')+
  (o.b||[]).map(t=>{const q=z.O[Math.round(t*4)];return avS(`M${(q[0]+q[3]*q[4]*.55).toFixed(1)} ${(q[1]-q[2]*q[4]*.55).toFixed(1)}Q${(q[0]+q[2]*1.6).toFixed(1)} ${(q[1]+q[3]*1.6).toFixed(1)} ${(q[0]-q[3]*q[4]*.55).toFixed(1)} ${(q[1]+q[2]*q[4]*.55).toFixed(1)}`,E.t[2],1.3,'opacity=".75"')}).join("")+
  (o.t?`<g transform="translate(${(x-dx*r*.1).toFixed(1)} ${(y-dy*r*.1).toFixed(1)}) rotate(${(Math.atan2(dy,dx)*57.3+90).toFixed(0)})"><path d="M${(-r*.6).toFixed(1)} ${(r*.75).toFixed(1)}V${(-r*.1).toFixed(1)}C${(-r*.6).toFixed(1)} ${(-r*.95).toFixed(1)} ${(r*.6).toFixed(1)} ${(-r*.95).toFixed(1)} ${(r*.6).toFixed(1)} ${(-r*.1).toFixed(1)}V${(r*.75).toFixed(1)}Q0 ${(r*1.15).toFixed(1)} ${(-r*.6).toFixed(1)} ${(r*.75).toFixed(1)}Z" fill="${E.n}" stroke="${kar(E.n,E.t[2],.5)}" stroke-width=".8"/></g>`:"")}
const et=(E,d,cz)=>avP(d,E.t[1])+(cz?avS(cz,cizgi(E),1.7):"");
const elde=(x,y,a,k,h)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">${h}</g>`;
/* kol: bilek tarafı c. Uzun kolluda kumaş, kıvrımlar ve manşet; kısada ten */
function kol(E,P,w0=66){const z=uzuv(P,E.k?w0*.86:w0,E.k?33:46,0),a=z.O[4],b=[a[0]-a[2]*20,a[1]-a[3]*20,a[2],a[3],a[4]+1],c=E.k?E.t[1]:E.c,k=E.k?cizgi(E):koyu(E.c,.42),sag=z.O.reduce((t,q)=>t+(q[3]-q[2]*.5),0)>0?z.S:z.G;
 const pt=(q,s,r=1)=>`${(q[0]+q[3]*q[4]*s*r).toFixed(1)} ${(q[1]-q[2]*q[4]*s*r).toFixed(1)}`;
 return avP(z.d,c,`stroke="${k}" stroke-width="2"`)+avP(yumusak([...z.O.map((q,i)=>[q[0]*.4+sag[i][0]*.6,q[1]*.4+sag[i][1]*.6]),...sag.slice().reverse()]),E.k?E.t[2]:koyu(E.c,.5),'opacity=".32"')+
 (E.k?"":[1,2].map((i,j)=>avS(`M${pt(z.O[i],j%2?.95:-.95)}Q${pt(z.O[i],j%2?.3:-.3)} ${pt(z.O[i+1],j%2?-.1:.1)}`,koyu(E.c,.42),2.2,'opacity=".6"')).join("")+
  `<path d="M${pt(b,1.02)}L${pt(a,1.06)}Q${(a[0]+a[2]*7).toFixed(1)} ${(a[1]+a[3]*7).toFixed(1)} ${pt(a,-1.06)}L${pt(b,-1.02)}Q${(b[0]+b[2]*7).toFixed(1)} ${(b[1]+b[3]*7).toFixed(1)} ${pt(b,1.02)}Z" fill="${acik(E.c,.13)}" stroke="${koyu(E.c,.42)}" stroke-width="1.800" stroke-linejoin="round"/>`)}
/* ---- eller: bilek 0,0'da, parmaklar yukarı ---- */
const bilek=E=>et(E,E.k?"M-11.500 16C-12 6 -14 -2 -17 -8H16C14 -2 11 6 10.500 16Z":"M-13 17C-14 8 -15 -2 -17 -8H16C15 -2 13 8 12 17Z",E.k?"M-13.500 3C-14.500 -1 -16 -4 -17 -8M12.500 3C13.500 -1 15 -4 16 -8":"M-13 17C-14 8 -15 0 -17 -8M12 17C13 8 14 0 16 -8");
/* uzun kolluda bilek manşetin içine girer, kısa kolluda koldan devam eder */
const kolel=(E,P,h,w)=>E.k?kol(E,P,w)+h:h+kol(E,P,w);
const AVD="M-17 -4C-26 -16 -27 -32 -25 -44 -22 -55 22 -56 25 -44 27 -30 23 -14 16 -4Z",AVK="M-17 -4C-26 -16 -27 -32 -25 -44M25 -44C27 -30 23 -14 16 -4";
const acikEl=E=>bilek(E)+par(E,[[-17,-46],[-22,-70],[-27,-90]],12.5,9,{b:[.1,.5]})+par(E,[[-5,-50],[-7,-76],[-8,-100]],13,9.4,{b:[.1,.5]})+par(E,[[7.5,-49],[10,-74],[12,-94]],12.5,9,{b:[.1,.5]})+par(E,[[19,-43],[25,-60],[31,-76]],11,8,{b:[.1,.5]})+par(E,[[-12,-12],[-34,-20],[-45,-45]],18,10.5,{b:[.6]})+et(E,AVD,"M25 -44C27 -30 23 -14 16 -4")+
 avP("M-18 -4C-26 -16 -24 -32 -12 -34 -2 -30 -2 -12 -8 -4Z",E.t[0],'opacity=".55"')+avP("M8 -50C20 -50 25 -46 25 -42 27 -30 23 -14 16 -4H4C14 -16 14 -36 8 -50Z",E.t[2],'opacity=".22"')+avS("M-9 -4C-2 -14 -2 -30 -14 -37M-15 -40C-4 -42 8 -36 15 -28M-4 -49C4 -42 14 -41 22 -42",E.t[2],1.5,'opacity=".7"');
const yumruk=(E,l)=>bilek(E)+et(E,AVD,AVK)+l;
const basustu=E=>par(E,[[-17,-8],[-12,-26],[9,-27]],16,11,{t:1});
const katla=(E,x,w=12.5)=>par(E,[[x,-50],[x+1,-38],[x,-27]],w,w*.86,{t:1});
const zafer=E=>par(E,[[-13,-46],[-20,-74],[-29,-98]],13,9.4,{b:[.1,.5]})+par(E,[[1,-50],[5,-78],[10,-106]],13.5,9.6,{b:[.1,.5]})+yumruk(E,avP("M-20 -40C-10 -52 4 -54 8 -48L4 -30H-14Z",E.t[1])+katla(E,20,11)+katla(E,9)+basustu(E));
const rock=E=>par(E,[[-17,-44],[-22,-70],[-24,-95]],12.5,9,{b:[.1,.5]})+par(E,[[20,-42],[26,-62],[31,-82]],11,8,{b:[.1,.5]})+yumruk(E,katla(E,8)+katla(E,-5,13)+basustu(E));
const sirt=E=>par(E,[[-17,-44],[-18,-70],[-15,-92]],12.5,9,{t:1,b:[.45]})+par(E,[[-5,-48],[-5,-76],[-3,-101]],13,9.4,{t:1,b:[.45]})+par(E,[[7.5,-48],[9,-74],[9,-96]],12.5,9,{t:1,b:[.45]})+par(E,[[19,-42],[22,-62],[22,-79]],11,8,{t:1,b:[.45]})+yumruk(E,avS("M-14 -42C-13 -34 -11 -26 -9 -20M-3 -44V-22M9 -43C8 -34 6 -28 4 -22",E.t[2],1.4,'opacity=".4"')+avP("M10 -52C22 -50 25 -46 25 -42 27 -30 23 -14 16 -4H6C14 -16 16 -36 10 -52Z",E.t[2],'opacity=".22"'));
/* Tek parça eller: dış çizgi tek şekil, parmak araları içeriden çizilir. Bilek 0,0'da, parmaklar yukarı.
   d şekil, ic parmak arası ve boğum çizgileri, go koyu alanlar, pa ışık alan yerler, ti tırnaklar */
const elCiz=(E,{d,ic="",go="",pa="",ti="",ince=""})=>`<linearGradient id="eg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${E.t[0]}"/><stop offset=".45" stop-color="${E.t[1]}"/><stop offset="1" stop-color="${kar(E.t[1],E.t[2],.55)}"/></linearGradient>`+avP(d,"url(#eg)")+(go?avP(go,E.t[2],'opacity=".34"'):"")+(pa?avP(pa,E.t[0],'opacity=".6"'):"")+(ince?avS(ince,E.t[2],1.3,'opacity=".65"'):"")+(ic?avS(ic,cizgi(E),1.9):"")+(ti?avP(ti,E.n,`stroke="${kar(E.n,E.t[2],.5)}" stroke-width=".8"`):"")+avS(d,cizgi(E),1.9);
/* başparmak yukarıda: parmaklar avuca kıvrık, öne bakan yüzleri görünür */
const EL_BEGEN={d:"M-21 16C-21 2 -30 -8 -34 -22 -38 -38 -36 -52 -29 -62 -23 -71 -23 -84 -24 -98 -24 -112 -8 -117 -3 -104 1 -93 2 -82 -1 -71 8 -76 24 -76 33 -71 43 -66 43 -56 37 -52 46 -48 46 -37 39 -33 46 -29 45 -18 38 -15 42 -10 39 -1 30 1 26 5 23 10 22 16Z",
 ic:"M37 -52C26 -55 10 -55 -3 -51M39 -33C27 -36 10 -36 -2 -32M38 -15C28 -18 12 -18 2 -14M-1 -71C-11 -68 -13 -56 -3 -51 -12 -48 -12 -36 -2 -32 -10 -29 -9 -17 2 -14 -4 -10 -1 -1 8 1",
 go:"M-3 -57C10 -61 28 -60 39 -58 39 -54 38 -53 37 -52 26 -55 10 -55 -3 -51ZM-3 -38C10 -42 30 -41 42 -39 42 -35 41 -34 39 -33 27 -36 10 -36 -2 -32ZM1 -20C12 -24 30 -23 41 -21 41 -17 40 -16 38 -15 28 -18 12 -18 2 -14ZM8 -4C18 -7 30 -6 38 -7 37 -2 34 0 30 1 26 5 23 10 22 16H4C4 8 5 2 8 1ZM-6 -98C-3 -90 -3 -80 -8 -70 -12 -66 -14 -58 -10 -52 -6 -60 -4 -68 -1 -71 2 -82 1 -93 -3 -104Z",
 pa:"M4 -71C14 -74 26 -73 32 -69 26 -66 12 -67 4 -66ZM6 -49C16 -51 30 -50 37 -47 30 -44 14 -45 6 -44ZM8 -30C18 -32 30 -31 37 -28 30 -25 16 -26 8 -25ZM-21 -102C-20 -110 -12 -111 -10 -105 -11 -94 -15 -88 -18 -84 -20 -90 -21 -96 -21 -102Z",
 ince:"M-23 -84C-18 -80 -8 -80 -1 -84M-30 -58C-24 -52 -16 -52 -10 -56M-22 -4C-16 -12 -12 -20 -12 -28"};
/* işaret parmağı dudakta: elin sırtı görünür, öbür parmaklar öne kıvrık */
const EL_SUS={d:"M-17 18C-18 4 -27 -6 -31 -20 -35 -34 -33 -46 -27 -54 -25 -74 -25 -98 -22 -118 -20 -131 -6 -131 -5 -118 -4 -98 -5 -78 -6 -62 -3 -69 9 -69 11 -59 14 -66 26 -64 26 -53 30 -58 39 -53 38 -43 38 -26 30 -12 22 -3 20 4 19 10 19 18Z",
 ic:"M-6 -62C-4 -52 -4 -42 -7 -33 -2 -27 7 -28 10 -33 15 -28 22 -30 25 -35 29 -31 34 -33 37 -37M11 -59C13 -50 13 -41 10 -33M26 -53C27 -46 27 -40 25 -35M-7 -33C-14 -28 -20 -30 -24 -37",
 go:"M-6 -40C-5 -36 -6 -34 -7 -33 -2 -27 7 -28 10 -33 15 -28 22 -30 25 -35 29 -31 34 -33 37 -37 35 -22 29 -11 22 -3 20 4 19 10 19 18H6C8 2 10 -10 4 -18 -2 -24 -8 -26 -7 -33ZM-10 -118C-9 -98 -10 -76 -11 -56L-6 -62C-5 -78 -4 -98 -5 -118Z",
 pa:"M-3 -60C0 -64 6 -63 7 -57 7 -50 7 -46 5 -42 0 -44 -3 -52 -3 -60ZM14 -56C17 -60 22 -58 22 -52 22 -47 22 -44 20 -41 16 -43 14 -50 14 -56ZM-21 -60C-21 -76 -20 -90 -19 -100 -17 -100 -16 -98 -16 -92 -16 -80 -17 -68 -18 -58Z",
 ti:"M-19.500 -111C-20 -127 -8 -127 -8 -111 -8 -106 -19 -106 -19.500 -111Z",ince:"M-23 -90C-18 -87 -10 -87 -6 -90M-23 -87C-18 -84 -10 -84 -6 -87M-14 -20C-10 -12 -8 -4 -8 6"};
/* çene yumruğa dayalı: dört parmak yan yana kıvrık, başparmak altlarından geçer */
const EL_YUMRUK={d:"M-22 20C-22 6 -32 -4 -36 -18 -40 -34 -38 -46 -33 -52 -30 -61 -17 -62 -14 -53 -11 -63 4 -63 6 -54 9 -62 22 -61 23 -51 27 -57 38 -53 37 -43 39 -26 35 -10 27 0 25 6 24 12 24 20Z",
 ic:"M-14 -53C-12 -44 -12 -34 -15 -26M6 -54C8 -45 8 -34 5 -26M23 -51C25 -43 25 -34 22 -27M-36 -28C-31 -21 -20 -20 -15 -26 -10 -19 1 -19 5 -26 10 -20 18 -21 22 -27 26 -22 33 -23 37 -30",
 go:"M-15 -32C-15 -28 -15 -27 -15 -26 -10 -19 1 -19 5 -26 10 -20 18 -21 22 -27 26 -22 33 -23 37 -30 37 -16 33 -7 27 0 25 6 24 12 24 20H8C14 8 18 -2 12 -10 0 -16 -24 -14 -34 -12 -37 -18 -37 -24 -36 -28 -31 -21 -20 -20 -15 -26Z",
 pa:"M-31 -48C-28 -55 -20 -55 -19 -48 -18 -42 -18 -38 -20 -34 -26 -34 -31 -40 -31 -48ZM-10 -50C-7 -57 0 -57 1 -50 2 -44 2 -38 0 -34 -6 -35 -10 -42 -10 -50ZM10 -49C13 -55 18 -54 19 -48 19 -42 19 -38 17 -34 12 -36 10 -42 10 -49Z"};
const BASP=E=>elCiz(E,{d:"M-36 -14C-30 -24 -12 -22 2 -19 13 -17 15 -5 5 -3 -6 -1 -18 0 -24 6 -32 2 -37 -6 -36 -14Z",pa:"M-30 -15C-22 -20 -8 -18 0 -16 -6 -13 -20 -12 -30 -10Z",ti:"M0 -15.500C8 -16 11 -7 4 -6 -1 -5.500 -4 -14 0 -15.500Z"});
/* elin sırtı, parmaklar bitişik: yanağa dayalı */
const EL_YANAK={d:"M-16 22C-17 6 -27 -8 -29 -28 -30 -44 -33 -58 -34 -70 -35 -80 -23 -82 -21 -73L-18 -58C-20 -72 -22 -84 -22 -95 -22 -105 -10 -106 -8 -96L-5 -62C-6 -76 -7 -90 -6 -102 -5 -112 7 -112 8 -102 9 -88 9 -74 8 -60 10 -72 11 -84 13 -92 15 -101 26 -99 25 -89 25 -70 26 -50 25 -34 24 -16 17 2 17 22Z",
 ic:"M-18 -58L-16 -44M-5 -62L-4 -46M8 -60L8 -45",
 go:"M19 -94C24 -94 25 -92 25 -89 25 -70 26 -50 25 -34 24 -16 17 2 17 22H6C10 2 18 -18 18 -40 18 -60 18 -78 19 -94ZM3 -106C7 -106 8 -104 8 -102 9 -88 9 -74 8 -60L8 -48C4 -60 3 -84 3 -106ZM-12 -100C-9 -100 -8 -98 -8 -96L-5 -62 -4 -48C-9 -60 -12 -80 -12 -100ZM-25 -77C-22 -77 -21 -75 -21 -73L-18 -58 -16 -46C-22 -54 -24 -66 -25 -77Z",
 pa:"M-24 -34C-22 -44 -10 -46 0 -44 4 -30 -4 -14 -10 -2 -18 -12 -24 -22 -24 -34Z",
 ti:"M-32 -72C-34 -81 -25 -82 -24 -74 -24 -69 -31 -68 -32 -72ZM-20 -96C-21 -105 -11 -106 -10.500 -97 -10.500 -91 -19.500 -90 -20 -96ZM-4 -102C-4 -111 6 -111 6 -102 6 -96 -4 -96 -4 -102ZM15.500 -90C17 -99 25 -97 24 -89 23 -84 14.500 -84 15.500 -90Z",
 ince:"M-28 -52C-25 -50 -22 -50 -19 -52M-19 -76C-15 -74 -11 -74 -7 -76M-5 -80C-1 -78 4 -78 8 -80M12 -72C16 -70 21 -70 25 -72M-15 -36C-13 -28 -10 -20 -7 -14M-3 -38V-18M9 -37C8 -28 6 -20 4 -14"};
/* kalbin sol yarısı (gövde ölçüsünde): dört parmak üst kavsi, başparmak alt ucu yapar */
const EL_KALP={d:"M92 428C90 404 92 384 102 366 112 344 134 326 160 323 180 321 195 330 200.500 344V366C194 354 180 348 168 351 154 355 148 367 152 378 158 390 180 400 200.500 418V434C184 430 166 424 150 414 142 416 138 424 136 434Z",
 ic:"M106 361C118 344 138 332 160 331 178 330 192 338 200 352M112 366C124 350 142 340 162 339 178 339 190 346 200 359M152 378C146 376 140 380 138 388",
 go:"M120 366C132 352 148 345 163 344 178 344 190 350 200.500 362V366C194 354 180 348 168 351 154 355 148 367 152 378 158 390 180 400 200.500 418V424C180 414 158 404 146 392 136 384 126 400 128 434H136C138 424 142 416 150 414 140 404 124 392 120 366ZM152 412C168 420 184 426 200.500 428V434C184 430 166 424 150 414Z",
 pa:"M108 372C118 350 140 334 160 327 176 324 188 328 195 336 180 326 158 332 142 342 126 352 116 366 112 386 108 384 107 378 108 372Z",
 ti:"M199.500 343C194 339 189 341 190.500 345 193 350 197 351 200.500 352ZM200.500 420C193 414 188 415 189 420 191 426 197 429 200.500 430Z",ince:"M134 342C138 346 140 351 140 356M166 385C164 390 163 396 164 402"};
const sarili=(E,y0,x,xs,ad=13.500)=>xs.map((s,i)=>par(E,[[x,y0+i*ad],[(x+s)/2,y0+i*ad-3],[s,y0+i*ad+1]],14.5-i*.5,11.5-i*.5,{t:1,b:[.45]})).join("");
/* iki elli poz: el bir kez yazılır, öbürü aynadaki eşi (kod yarıya iner) */
const cift=h=>`<g id="el">${h}</g><use href="#el" transform="translate(400 0) scale(-1 1)"/>`;
const POZ=[["Düz",()=>""],
["El sallayan",E=>{const el=elde(0,0,0,1.3,acikEl(E)),iz=(a,o)=>`<use href="#sel" transform="translate(326 330) rotate(${a})" opacity="${o}"/>`;
 return `<defs><g id="sel">${el}</g></defs>`+kolel(E,[[390,476],[352,410],[330,344]],iz(-20,.16)+iz(28,.16)+iz(-9,.26)+iz(17,.26)+iz(4,1))+avS("M287 190C292 184 298 180 305 177M383 204C391 214 396 226 398 240M372 184C377 188 382 193 385 198","#fff",4.5,'opacity=".85"')}],
["Zafer işareti",E=>kolel(E,[[396,480],[338,424],[326,350]],elde(325,339,-3,1.25,zafer(E)))],
["Rock işareti",E=>kolel(E,[[396,480],[338,424],[326,350]],elde(325,339,-3,1.25,rock(E)))],
["Beğendim",E=>kolel(E,[[372,500],[326,450],[309,384]],elde(306,372,-3,1.12,elCiz(E,EL_BEGEN)))],
["Sus işareti",E=>kolel(E,[[344,500],[262,462],[224,392]],elde(219,376,-4,1.14,elCiz(E,EL_SUS)))],
["Düşünen",E=>kolel(E,[[364,500],[276,450],[222,352]],elde(212,330,-9,1.2,elCiz(E,EL_YUMRUK)+BASP(E)))],
["Elleri yanakta",E=>cift(kolel(E,[[72,500],[116,420],[146,342]],elde(145,322,-5,1.12,elCiz(E,EL_YANAK))))],
["Kolları bağlı",E=>{const k=E.k?cizgi(E):koyu(E.c,.42),r=E.k?E.t[1]:E.c,d=E.k?E.t[2]:koyu(E.c,.5);
 const arka=avP("M392 350C396 410 372 436 320 430 282 426 240 418 206 408L214 380C244 386 274 384 296 374 318 364 332 350 340 328Z",r,`stroke="${k}" stroke-width="2"`)+avP("M392 356C396 410 372 436 320 428 290 424 250 414 220 406 270 408 330 412 352 394 366 382 376 366 378 346Z",d,'opacity=".28"');
 const on=avP("M8 356C2 410 28 438 82 430 138 422 214 404 262 386L252 346C196 358 138 366 100 368 78 366 66 352 60 334Z",r,`stroke="${k}" stroke-width="2"`)+avP("M8 360C4 410 28 438 82 430 138 422 214 404 262 386L259 374C206 392 130 408 84 408 44 406 20 390 8 360Z",d,'opacity=".3"')+
  (E.k?"":avS("M66 346C74 362 90 372 112 372M70 400C84 394 92 386 96 376M150 364C158 372 160 384 156 396M196 356C204 366 206 378 202 390",k,2.2,'opacity=".6"')+avP("M240 348L256 344C264 356 268 372 266 386L250 392C252 376 248 360 240 348Z",acik(E.c,.13),`stroke="${k}" stroke-width="1.800"`));
 return arka+on+elde(262,366,66,1.12,sirt(E))}],
["Kahve içen",E=>{return kolel(E,[[398,480],[364,428],[334,372]],elde(330,360,-16,1.1,bilek(E)+et(E,"M-17 -2C-30 -16 -34 -40 -24 -54 -8 -64 16 -58 22 -44 26 -28 22 -12 15 -2Z","M22 -44C26 -28 22 -12 15 -2")))+
 avS("M254 300C228 296 224 344 256 344","#CFC5B6",12)+avS("M254 300C228 296 224 344 256 344","#F7F1E7",8.5)+avP("M248 284H324L318 360C316 370 256 370 254 360Z","#F7F1E7",'stroke="#CFC5B6" stroke-width="2"')+avP("M300 284H324L318 360C317 366 300 368 290 368 298 346 300 312 300 284Z","#B8A993",'opacity=".4"')+`<ellipse cx="286" cy="284" rx="38" ry="9" fill="#FFFBF4" stroke="#CFC5B6" stroke-width="2"/><ellipse cx="286" cy="285.500" rx="32" ry="6.400" fill="#4A2A1A"/><path d="M262 284C270 280 288 279 298 281" stroke="#9A6A44" stroke-width="2" fill="none"/>`+
 avS("M274 268C264 254 284 246 274 230M296 268C288 256 304 248 296 234","#fff",4.5,'opacity=".4"')+sarili(E,308,326,[276,270,272,280],14)}],
["Telefona bakan",E=>kolel(E,[[402,480],[366,430],[334,380]],elde(330,368,-20,1.1,bilek(E)+et(E,"M-17 -2C-30 -16 -34 -40 -24 -54 -8 -64 16 -58 22 -44 26 -28 22 -12 15 -2Z","M22 -44C26 -28 22 -12 15 -2"))+`<g transform="rotate(8 288 316)"><rect x="249" y="244" width="78" height="146" rx="14" fill="#15121B" stroke="#4A4456" stroke-width="2.500"/><path d="M249 300C276 292 306 262 318 244H313C327 244 327 250 327 258V376C327 390 320 390 313 390H263C249 390 249 384 249 376Z" fill="#fff" opacity=".05"/><rect x="256" y="251" width="34" height="36" rx="10" fill="#272231"/>${[[265,260],[265,277],[281,268]].map(([x,y])=>avC(x,y,6,"#0B090F")+avC(x,y,3.800,"#26415A")+avC(x-1.5,y-1.5,1.3,"#BFE2FF")).join("")}</g>`+sarili(E,318,328,[272,266,268,276],14))],
["Elleri kalp",E=>`<g transform="translate(0 -24)">${cift(kolel(E,[[-10,500],[50,470],[112,424]],elCiz(E,EL_KALP),62))}</g>`]];
/* ---------- BİRLEŞTİR ---------- */
const renk=(l,v)=>typeof v==="string"?v:l[v];
const KISA=new Set(["Tişört","V yaka","Çizgili tişört","Atlet","Askılı","Omuz açık","Salopet","Forma"]);
const KAPALI=new Set(["Boğazlı kazak","Kapüşonlu","Kürklü parka"]);
const ACI=[["Düz",0],["Sola yatık",-6],["Sağa yatık",6]];
/* tek: her parçaya ayrı kimlik verir (sayfaya doğrudan konan çizimler birbirine karışmasın) */
let sayac=0;
function avatar(s,tek){const t=TEN[s.ten],hc=uclu(renk(SACR,s.sacr)),oc=uclu(renk(KUMAS,s.ortur)),S=SAC[s.sac],ortulu=S[1]==="o",h=S[2](ortulu?oc:hc),bc=uclu(s.sakalr===-1?renk(SACR,s.sacr):renk(SACR,s.sakalr)),z=renk(ZEMINR,s.zeminr),Y=YUZ[s.f?"k":"e"][s.yuz];
 const sap=ortulu?SAPKA[0]:SAPKA[s.sapka],sc=renk(KUMAS,s.sapkar),kes=sap[2],gc=ortulu?oc:hc,[ta,tn,tk]=t;
 const kc=x=>x?(kes?`<g clip-path="url(#k)">${x}</g>`:x):"";
 const yk=s.kad&&!s.poz,K=KIYAFET[s.kiy],c1=renk(KUMAS,s.kiyr),c2=renk(KUMAS,s.kiyr2),kasr=s.kasr===-1?koyu(renk(SACR,s.sacr),.15):renk(SACR,s.kasr);
 const defs=avL("z",[z,koyu(z,.58)],'x1="0" y1="0" x2=".6" y2="1"')+avR("i",acik(z,.7),.5)+avL("t",t,'x1="0" y1=".1" x2="1" y2=".75"')+avL("s",gc,'x1=".1" y1="0" x2=".85" y2="1"')+avL("q",[gc[1],gc[2]],'x1="0" y1="0" x2="0" y2="1"')+avR("y","#E8505B",[0,s.f?.22:.13,.42][s.allik])+`<clipPath id="f"><path d="${Y}"/></clipPath>`+(kes?`<clipPath id="k"><path d="M118 ${kes}H282C340 ${kes+8} 372 ${kes+46} 372 ${kes+90}V460H28V${kes+90}C28 ${kes+46} 60 ${kes+8} 118 ${kes}Z"/></clipPath>`:"");
 const kulakUst=h.kulaksiz&&!kes&&!h.ortu&&s.kupe>0,kulak=(h.kulaksiz&&!kes&&!kulakUst)||h.ortu?"":avP("M137 172C121 158 113 176 118.500 192 121.500 202 122 212 129.500 214 136.500 215 139.500 210 140 203Z",tn)+avS("M134 173C124 167 119.500 177 123 189M124 190C125 197 126 202 127.500 206",tk,1.8,'opacity=".75"')+avP("M135 181C128 178 126.500 186 129 192 131 198 134 200 137 199Z",tk,'opacity=".6"')+avP("M263 172C279 158 287 176 281.500 192 278.500 202 278 212 270.500 214 263.500 215 260.500 210 260 203Z",kar(tn,tk,.6))+avS("M266 173C276 167 280.500 177 277 189M276 190C275 197 274 202 272.500 206",tk,1.8)+avP("M265 181C272 178 273.500 186 271 192 269 198 266 200 263 199Z",koyu(tk,.12),'opacity=".55"');
 const acikO=K[3]?avP(s.f?"M26 430C34 366 92 342 140 326L260 326C308 342 366 366 374 430Z":"M16 430C22 356 86 334 134 320L266 320C314 334 378 356 384 430Z",tn)+avP("M284 336C330 348 372 372 378 430L312 430C312 384 300 356 284 336Z",tk,'opacity=".5"')+avS("M148 346C164 350 178 354 190 362M252 346C236 350 222 354 210 362",tk,3,'opacity=".5"'):"";
 const boyun=acikO+avP(s.f?"M172 236L171 300C168 314 150 320 132 326L104 430H296L268 326C250 320 232 314 229 300L228 236Z":"M162 236L161 296C158 312 138 320 116 328L100 430H300L284 328C262 320 242 312 239 296L238 236Z",tn)+avP(s.f?"M171 240C184 280 214 282 229 240L229 292C212 304 186 300 171 284Z":"M161 262C178 284 220 286 239 262L239 290C218 306 182 302 161 284Z",tk,'opacity=".75"');
 const yuz=avP(Y,"url(#t)")+`<g clip-path="url(#f)">${avP("M252 84C244 140 250 200 216 280L280 280 280 84Z",tk,'opacity=".28"')}<ellipse cx="159" cy="213" rx="24" ry="16" fill="url(#y)"/><ellipse cx="241" cy="213" rx="24" ry="16" fill="url(#y)"/></g>`;
 const M=renk(METAL,s.metal),bas=`<g transform="rotate(${ACI[s.aci][1]} 200 300)">`,det=Object.keys(DETAY).filter(k=>s.det.includes(k)).map(k=>DETAY[k][1](t)).join("");
 let out=`<defs>${defs}</defs><g transform="scale(.5)"><rect width="400" height="400" fill="url(#z)"/>${SAHNE[s.sahne][1](z)}<circle cx="150" cy="130" r="200" fill="url(#i)"/><g transform="translate(200 ${yk?226:210}) scale(${yk?1.1:.95}) translate(-200 -200)">${bas}${kes&&S[0]==="At kuyruğu"?avP("M244 196C300 196 318 240 312 296 306 322 292 330 276 336 286 296 268 262 236 244Z","url(#q)"):kc(h.arka)}</g><g transform="translate(0 -14)">${boyun}${K[1](c1,c2)}${h.ortu?"":KOLYE[s.kolye][1](M,{t,f:s.f,g:KAPALI.has(K[0])})}</g>${bas}${kulakUst?"":kulak}${yuz}${det}${ciz_goz(s,t)}${ciz_kas(s,kasr)}${ciz_burun(s,t)}${SAKAL[s.sakal][1](bc)}${ciz_agiz(s,t)}${BIYIK[s.biyik][1](bc)}${s.gozluk===8?GOZLUK[8][1](renk(METAL,s.gozlukr)):""}${kc(h.on)}${kulakUst?kulak:""}${h.ortu?"":KUPE[s.kupe][1](M)}${s.gozluk&&s.gozluk!==8?GOZLUK[s.gozluk][1](renk(METAL,s.gozlukr)):""}${sap[1](sc)}</g>${h.once||""}${POZ[s.poz][1]({t,c:K[0]==="Salopet"?c2:c1,k:KISA.has(K[0]),f:s.f,n:s.f&&s.dudakr?renk(DUDAKR,s.dudakr):kar(t[0],"#F2B8A8",.45)})}</g></g>`;
 const ortakUc=' stroke-linecap="round" stroke-linejoin="round"';out=out.split(ortakUc).join("").replace('<g transform="scale(.5)">',`<g transform="scale(.5)"${ortakUc}>`);// her çizgide tekrar yazılmaz, hepsi dıştaki gruptan alır
 out=out.replace(/(\d)\.0(?=[ "A-Za-z])/g,"$1");// sifir kırpma: kod kısalır
 if(!tek)return out;
 const n="a"+(++sayac).toString(36)+"_";
 return out.replace(/ id="(\w+)"/g,(_,i)=>` id="${n}${i}"`).replace(/url\(#(\w+)\)/g,(_,i)=>`url(#${n}${i})`).replace(/ href="#(\w+)"/g,(_,i)=>` href="#${n}${i}"`)}
/* ---------- KISA KOD ---------- */
const TABAN={f:1,ten:3,yuz:0,aci:0,allik:1,goz:0,bakis:0,kirpik:1,kas:1,burun:0,agiz:0,dudak:1,sakal:0,biyik:0,kiy:0,sapka:0,gozluk:0,kupe:0,kolye:0,sahne:0,kad:0,poz:0,det:[],sac:0,gozr:1,far:0,kasr:-1,dudakr:0,sacr:3,ortur:12,sakalr:-1,kiyr:11,kiyr2:1,sapkar:3,gozlukr:3,metal:0,zeminr:5};
const ALAN=[["f",1,2],["ten",1,TEN.length],["yuz",1,5],["aci",1,ACI.length],["allik",1,3],["goz",1,GOZ.length],["bakis",1,BAKIS.length],["kirpik",1,KIRPIK.length],["kas",1,KAS.length],["burun",1,BURUN.length],["agiz",1,AGIZ.length],["dudak",1,DUDAK.length],["sakal",1,SAKAL.length],["biyik",1,BIYIK.length],["kiy",1,KIYAFET.length],["sapka",1,SAPKA.length],["gozluk",1,GOZLUK.length],["kupe",1,KUPE.length],["kolye",1,KOLYE.length],["sahne",1,SAHNE.length],["kad",1,2],["poz",1,POZ.length],["det",2,256],["sac",2,SAC.length],
 ["gozr",3,GOZR.length,1],["far",3,FARR.length,1],["kasr",3,SACR.length,2],["dudakr",3,DUDAKR.length,1],["sacr",3,SACR.length,1],["ortur",3,KUMAS.length,1],["sakalr",3,SACR.length,2],["kiyr",3,KUMAS.length,1],["kiyr2",3,KUMAS.length,1],["sapkar",3,KUMAS.length,1],["gozlukr",3,METAL.length,1],["metal",3,METAL.length,1],["zeminr",3,ZEMINR.length,1]];
const DK=Object.keys(DETAY),BOY=ALAN.reduce((t,a)=>t+a[1],2);
// Üyenin kendi seçtiği renk 32'şer basamağa yuvarlanır ki üç harfe sığsın
const yuvar=h=>{const v=hx(h).map(x=>Math.round(x/255*31));return "#"+v.map(x=>Math.round(x/31*255).toString(16).padStart(2,"0")).join("")};
function kodla(s){return "y1"+ALAN.map(([k,n,m,r])=>{let v=s[k];
  if(k==="det")v=DK.reduce((t,d,i)=>t|(v.includes(d)?1<<i:0),0);
  else if(r)v=typeof v==="string"?2000+hx(v).reduce((t,x)=>t*32+Math.round(x/255*31),0):v+1;
  return v.toString(36).padStart(n,"0")}).join("")}
function coz(k){if(typeof k!=="string"||k.length!==BOY||!/^y1[a-z0-9]+$/.test(k))return null;const s={};let p=2;
  for(const [a,n,m,r] of ALAN){let v=parseInt(k.substr(p,n),36);p+=n;
    if(a==="det"){if(v>=m)return null;s.det=DK.filter((d,i)=>v>>i&1);continue}
    if(r){if(v>=2000){v-=2000;if(v>32767)return null;s[a]="#"+[v>>10,v>>5&31,v&31].map(x=>Math.round(x/31*255).toString(16).padStart(2,"0")).join("");continue}
      v--;if(v<(r===2?-1:0)||v>=m)return null;s[a]=v;continue}
    if(v>=m)return null;s[a]=v}
  return s}
return{TABAN,TEN,SACR,GOZR,DUDAKR,FARR,KUMAS,ZEMINR,METAL,DETAY,GOZ,KIRPIK,BAKIS,KAS,BURUN,AGIZ,DUDAK,SAC,SAKAL,BIYIK,KIYAFET,SAPKA,GOZLUK,KUPE,KOLYE,SAHNE,POZ,ACI,renk,uclu,kar,yuvar,ciz:avatar,kodla,coz,var:k=>!!coz(k)}})();
