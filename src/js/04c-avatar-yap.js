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
/* ---------- SAKAL / BIYIK ---------- */
const FAV="M130 158C130 196 135 218 146 236 152 222 147 194 143 160Z";
const SAKAL=[["Yok",()=>""],["Hafif kirli",b=>avKirli(b[1],.22)],["Kirli sakal",b=>avKirli(b[1],.46)],["Kısa sakal",b=>avSakal(b[1],b[2],-4)],["Dolgun sakal",b=>avSakal(b[1],b[2],12)],["Uzun sakal",b=>avSakal(b[1],b[2],46)],
["Keçi sakalı",b=>avP("M181 259C190 255 210 255 219 259 224 276 212 296 200 302 188 296 176 276 181 259Z",b[1])+avS("M192 266C193 278 196 286 200 292M207 266C207 274 206 280 205 284",b[0],2.2,'opacity=".6"')],
["Top sakal",b=>`<path fill-rule="evenodd" fill="${b[1]}" d="M164 242C162 222 180 219 200 225 220 219 238 222 236 242 238 268 222 288 200 288S162 268 164 242ZM175 240C176 254 188 261 200 261S224 254 225 240C214 233 206 233 200 235 194 233 186 233 175 240Z"/>`+avS("M182 268C188 276 194 280 200 281",b[0],2.2,'opacity=".5"')],
["Favori",b=>avP(FAV,b[1])+ayna(avP(FAV,b[1]))],["Çene altı",b=>`<path fill-rule="evenodd" fill="${b[1]}" d="M130 170C130 214 134 240 146 256 162 276 182 284 200 284S238 276 254 256C266 240 270 214 270 170L262 172C262 204 256 228 242 244 230 258 214 264 200 264S170 258 158 244C144 228 138 204 138 172Z"/>`]];
const BIYIK=[["Yok",()=>""],["Klasik",b=>avBiyik(b[1],b[0])],["Pala",b=>avP("M200 225C188 215 170 221 156 244 171 249 190 244 200 236 210 244 229 249 244 244 230 221 212 215 200 225Z",b[1])+avS("M194 229C184 227 172 232 165 241M206 229C216 227 228 232 235 241",b[0],2.2)],
["İnce",b=>avS("M179 233C187 227 195 228 199 230M221 233C213 227 205 228 201 230",b[1],4)],["Burma",b=>avP("M200 226C188 218 172 224 163 236 156 242 147 238 149 228 141 238 146 250 160 249 176 248 190 241 200 235 210 241 224 248 240 249 254 250 259 238 251 228 253 238 244 242 237 236 228 224 212 218 200 226Z",b[1])+avS("M194 229C184 228 176 232 170 239M206 229C216 228 224 232 230 239",b[0],2)],
["Badem",b=>avP("M199 228C192 224 183 226 179 235 186 237 194 235 199 232ZM201 228C208 224 217 226 221 235 214 237 206 235 201 232Z",b[1])]];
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
const ikiz=f=>f(125)+f(275);
const KUPE=[["Yok",()=>""],["İnci",()=>ikiz(x=>avC(x,211,5.5,"#FFF8EA")+avC(x-1.6,209,1.8,"#fff"))],["Küçük halka",c=>avKupe(c,8)],["Büyük halka",c=>avKupe(c,17)],["Tek taş",c=>ikiz(x=>avP(`M${x} 203L${x+7} 211 ${x} 220 ${x-7} 211Z`,c)+avS(`M${x-3} 210L${x} 206`,"#fff",2))],["Sallantılı",c=>ikiz(x=>avC(x,209,4,c)+avS(`M${x} 212V224`,c,2.4)+avP(`M${x} 222L${x+7} 238 ${x} 250 ${x-7} 238Z`,c))],["Püskül",c=>ikiz(x=>avC(x,209,4.5,c)+avS(`M${x-5} 218L${x-7} 246M${x} 218V250M${x+5} 218L${x+7} 246`,c,3.4))],["Tek kulakta halka",c=>`<circle cx="275" cy="219" r="8" fill="none" stroke="${c}" stroke-width="4"/>`],["Üçlü piercing",c=>avC(125,211,3.6,c)+avC(122,199,3.2,c)+avC(122,187,3,c)+avC(275,211,3.6,c)]];
const KOLYE=[["Yok",()=>""],["İnce zincir",c=>avS("M152 320C166 346 184 354 200 356 216 354 234 346 248 320",c,2.8)],["Madalyon",c=>avS("M150 322C164 352 184 364 200 366 216 364 236 352 250 322",c,2.8)+avC(200,374,9,c)+avC(198,372,4,"#fff",.45)],["Kalın zincir",c=>avS("M148 322C164 358 184 370 200 372 216 370 236 358 252 322",koyu(c,.25),10)+avS("M148 322C164 358 184 370 200 372 216 370 236 358 252 322",c,8,'stroke-dasharray="1 11"')],["İnciler",()=>{let h="";for(let i=0;i<=14;i++){const u=i/14,x=152+96*u,y=318+Math.sin(u*Math.PI)*36;h+=avC(x.toFixed(1),y.toFixed(1),4.6,"#FFF8EA")+avC((x-1.3).toFixed(1),(y-1.4).toFixed(1),1.4,"#fff")}return h}],["Tasma",c=>avS("M168 300C184 311 216 311 231 299",c,9)+avC(200,311,4.5,"#F0C36B")],["Kalp",c=>avS("M152 320C166 348 184 358 200 360 216 358 234 348 248 320",c,2.6)+avP("M200 364C194 354 182 358 184 368 186 376 196 380 200 386 204 380 214 376 216 368 218 358 206 354 200 364Z",c)]];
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
/* ---------- POZLAR ----------
   Parmaklar kalın, yuvarlak uçlu çizgiyle çizilir: önce koyu kenar, üstüne ten. E: {t ten, c kıyafet rengi, k kısa kollu mu} */
const par=(E,d,w)=>avS(d,kar(E.t[1],E.t[2],.75),w+3)+avS(d,E.t[1],w);
const avuc=(E,d)=>avP(d,E.t[1],`stroke="${kar(E.t[1],E.t[2],.75)}" stroke-width="3" stroke-linejoin="round"`);
const elde=(x,y,a,k,h)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">${h}</g>`;
/* kol: dirsekten bileğe. Uzun kolluda kumaş bileğe kadar gelir, kısada ten görünür */
const kol=(E,d,bd)=>E.k?avS(d,kar(E.t[1],E.t[2],.75),35)+avS(d,E.t[1],32):avS(d,koyu(E.c,.4),49)+avS(d,E.c,45)+`<path d="${bd}" fill="none" stroke="${koyu(E.c,.3)}" stroke-width="48"/><path d="${bd}" fill="none" stroke="${acik(E.c,.12)}" stroke-width="43"/>`;
const AVC="M-17 4C-25 -14 -27 -32 -22 -48L21 -48C26 -32 24 -12 17 4Z",YUMRUK="M-19 4C-27 -12 -28 -30 -24 -44 -14 -52 14 -52 23 -44 28 -30 26 -12 18 4Z";
const acikEl=E=>par(E,"M-15 -14C-28 -22 -35 -34 -40 -48",13)+avuc(E,AVC)+par(E,"M-16 -46L-23 -86",12.5)+par(E,"M-5 -48L-7 -96",13)+par(E,"M7 -48L9 -93",12.5)+par(E,"M17 -45L25 -78",11)+avP("M-15 0C-22 -16 -23 -32 -20 -47L20 -47C23 -32 22 -14 15 0Z",E.t[1])+avS("M-14 -24C-4 -30 8 -30 16 -25M-12 -14C-10 -24 -4 -34 4 -38",E.t[2],2,'opacity=".55"');
const zafer=E=>par(E,"M-11 -44L-27 -92",13)+par(E,"M2 -46L9 -97",13)+avuc(E,YUMRUK)+avP("M-18 -38C-10 -44 0 -46 8 -46L4 -36Z",E.t[1])+par(E,"M10 -42L9 -24",12)+par(E,"M20 -38L18 -22",10.5)+par(E,"M-16 -12C-6 -20 2 -24 11 -27",12.5);
const rock=E=>par(E,"M-16 -42L-22 -90",12.5)+par(E,"M18 -40L26 -80",11)+avuc(E,YUMRUK)+avP("M-22 -36L-10 -42 -10 -32ZM12 -40L22 -34 14 -28Z",E.t[1])+par(E,"M-5 -44L-5 -24",12)+par(E,"M7 -44L7 -25",12)+par(E,"M-18 -10C-8 -16 0 -18 9 -19",12.5);
const begen=E=>par(E,"M-10 -40C-14 -56 -13 -70 -9 -84",14)+avuc(E,"M-22 2C-27 -12 -27 -34 -18 -46L16 -46C26 -36 26 -8 18 2Z")+[-41,-29,-17,-6].map((y,i)=>par(E,`M-2 ${y}L${[20,22,21,17][i]} ${y+1}`,10.5)).join("");
const isaret=E=>par(E,"M-8 -40L-4 -98",13)+avuc(E,YUMRUK)+avP("M-16 -36L0 -40 0 -30Z",E.t[1])+par(E,"M5 -42L5 -24",12)+par(E,"M17 -39L16 -23",11)+par(E,"M-17 -12C-8 -18 0 -21 8 -22",12.5);
const kaydir=(x,y,h)=>`<g transform="translate(${x} ${y})">${h}</g>`;
const POZ=[["Düz",()=>""],
["El sallayan",E=>kol(E,"M372 440L338 330","M341 340L337 326")+elde(334,312,-6,.95,acikEl(E))],
["Zafer işareti",E=>kol(E,"M372 460L336 340","M339 350L335 336")+elde(332,322,-4,1,zafer(E))],
["Rock işareti",E=>kol(E,"M372 460L336 340","M339 350L335 336")+elde(332,322,-2,1,rock(E))],
["Beğendim",E=>kaydir(-16,-34,(()=>(kol(E,"M392 500L322 372","M328 381L319 368")+elde(312,356,-4,1.05,begen(E))))())],
["Sus işareti",E=>kol(E,"M300 440L234 352","M241 361L230 347")+elde(212,334,-3,.96,isaret(E))],
["Düşünen",E=>kol(E,"M318 440L262 340","M267 350L259 336")+elde(247,322,-20,.95,par(E,"M-20 -22C-27 -38 -27 -52 -24 -64",13)+avuc(E,YUMRUK)+[-17,-5,7,18].map((x,i)=>par(E,`M${x} -42L${x-1} -24`,[12,12,12,11][i])).join(""))],
["Elleri yanakta",E=>{const h=kol(E,"M66 470L124 302","M119 316L125 298")+elde(131,284,-9,.9,avuc(E,AVC)+par(E,"M-16 -46L-16 -80",12)+par(E,"M-5 -48L-4 -90",12.5)+par(E,"M7 -48L8 -88",12)+par(E,"M18 -42L22 -72",11.5)+avP("M-15 0C-22 -16 -23 -32 -20 -47L20 -47C23 -32 22 -14 15 0Z",E.t[1]));return h+ayna(h)}],
["Kolları bağlı",E=>kaydir(0,-26,(()=>{const s=E.k?E.t[1]:E.c,d=E.k?kar(E.t[1],E.t[2],.75):koyu(E.c,.42),w=E.k?38:48,b=(p)=>avS(p,d,w+4)+avS(p,s,w);return b("M352 372C340 420 240 410 150 384")+b("M48 372C60 426 170 424 268 384")+elde(284,378,62,.82,avuc(E,"M-19 6C-26 -12 -26 -30 -20 -42L20 -42C26 -30 24 -10 18 6Z")+[-15,-5,6,16].map((x,i)=>par(E,`M${x} -40L${x} ${[-62,-67,-66,-58][i]}`,11.5)).join(""))})())],
["Kahve içen",E=>kaydir(-12,-20,(()=>(kol(E,"M420 500L330 388","M337 396L326 384")+avP("M262 318H316L311 380C310 386 268 386 267 380Z","#F6F1E8",'stroke="#CFC5B4" stroke-width="3" stroke-linejoin="round"')+avS("M264 330C246 328 242 362 268 362","#F6F1E8",7)+`<ellipse cx="289" cy="319" rx="26" ry="6" fill="#5A3422"/>`+avS("M278 304C272 294 284 288 278 276M296 304C290 292 302 286 297 272","#fff",4,'opacity=".55"')+avuc(E,"M306 334C326 334 338 350 336 372 330 388 312 388 300 380Z")+[338,350,362,373].map((y,i)=>par(E,`M${314} ${y}L${[288,284,285,290][i]} ${y+1}`,11)).join("")))())],
["Telefona bakan",E=>kaydir(-12,-20,(()=>(kol(E,"M420 500L326 396","M334 404L322 392")+`<g transform="rotate(10 290 340)"><rect x="262" y="286" width="56" height="100" rx="10" fill="#1B1722" stroke="#3A3446" stroke-width="3"/><rect x="268" y="293" width="22" height="24" rx="7" fill="#2E2938"/>${avC(275,301,4,"#6FA8D6")}${avC(283,309,4,"#6FA8D6")}</g>`+avuc(E,"M300 352C322 348 336 362 334 384 326 398 308 398 296 388Z")+[346,358,370,381].map((y,i)=>par(E,`M312 ${y}L${[278,274,275,280][i]} ${y-3}`,11.5)).join("")))())],
["Elleri kalp",E=>{const h=kol(E,"M30 480L122 392","M113 401L127 387")+par(E,"M142 362C138 316 188 300 200 328",13)+avuc(E,"M122 384C118 366 130 350 148 350 162 356 168 374 158 392 146 402 130 398 122 384Z")+par(E,"M150 366C146 332 188 316 199 342",14)+par(E,"M150 384C164 378 184 386 198 400",14)+avP("M132 382C128 368 138 358 150 360 158 368 158 380 150 388 142 390 136 388 132 382Z",E.t[1]);return h+ayna(h)}]];
/* ---------- BİRLEŞTİR ---------- */
const renk=(l,v)=>typeof v==="string"?v:l[v];
const KISA=new Set(["Tişört","V yaka","Çizgili tişört","Atlet","Askılı","Omuz açık","Salopet","Forma"]);
const ACI=[["Düz",0],["Sola yatık",-6],["Sağa yatık",6]];
/* tek: her parçaya ayrı kimlik verir (sayfaya doğrudan konan çizimler birbirine karışmasın) */
let sayac=0;
function avatar(s,tek){const t=TEN[s.ten],hc=uclu(renk(SACR,s.sacr)),oc=uclu(renk(KUMAS,s.ortur)),S=SAC[s.sac],ortulu=S[1]==="o",h=S[2](ortulu?oc:hc),bc=uclu(s.sakalr===-1?renk(SACR,s.sacr):renk(SACR,s.sakalr)),z=renk(ZEMINR,s.zeminr),Y=YUZ[s.f?"k":"e"][s.yuz];
 const sap=ortulu?SAPKA[0]:SAPKA[s.sapka],sc=renk(KUMAS,s.sapkar),kes=sap[2],gc=ortulu?oc:hc,[ta,tn,tk]=t;
 const kc=x=>x?(kes?`<g clip-path="url(#k)">${x}</g>`:x):"";
 const yk=s.kad&&!s.poz,K=KIYAFET[s.kiy],c1=renk(KUMAS,s.kiyr),c2=renk(KUMAS,s.kiyr2),kasr=s.kasr===-1?koyu(renk(SACR,s.sacr),.15):renk(SACR,s.kasr);
 const defs=avL("z",[z,koyu(z,.58)],'x1="0" y1="0" x2=".6" y2="1"')+avR("i",acik(z,.7),.5)+avL("t",t,'x1="0" y1=".1" x2="1" y2=".75"')+avL("s",gc,'x1=".1" y1="0" x2=".85" y2="1"')+avL("q",[gc[1],gc[2]],'x1="0" y1="0" x2="0" y2="1"')+avR("y","#E8505B",[0,s.f?.22:.13,.42][s.allik])+`<clipPath id="f"><path d="${Y}"/></clipPath>`+(kes?`<clipPath id="k"><path d="M118 ${kes}H282C340 ${kes+8} 372 ${kes+46} 372 ${kes+90}V460H28V${kes+90}C28 ${kes+46} 60 ${kes+8} 118 ${kes}Z"/></clipPath>`:"");
 const kulak=h.kulaksiz&&!kes?"":h.ortu?"":avP("M136 172C122 162 116 178 121 192 125 206 133 210 139 204Z",tn)+avP("M264 172C278 162 284 178 279 192 275 206 267 210 261 204Z",tk)+avS("M126 178C129 184 131 190 132 197",tk,2.2)+avS("M274 178C271 184 269 190 268 197",tn,2.2,'opacity=".5"');
 const acikO=K[3]?avP(s.f?"M26 430C34 366 92 342 140 326L260 326C308 342 366 366 374 430Z":"M16 430C22 356 86 334 134 320L266 320C314 334 378 356 384 430Z",tn)+avP("M284 336C330 348 372 372 378 430L312 430C312 384 300 356 284 336Z",tk,'opacity=".5"')+avS("M148 346C164 350 178 354 190 362M252 346C236 350 222 354 210 362",tk,3,'opacity=".5"'):"";
 const boyun=acikO+avP(s.f?"M172 236L171 300C168 314 150 320 132 326L104 430H296L268 326C250 320 232 314 229 300L228 236Z":"M162 236L161 296C158 312 138 320 116 328L100 430H300L284 328C262 320 242 312 239 296L238 236Z",tn)+avP(s.f?"M171 240C184 280 214 282 229 240L229 292C212 304 186 300 171 284Z":"M161 262C178 284 220 286 239 262L239 290C218 306 182 302 161 284Z",tk,'opacity=".75"');
 const yuz=avP(Y,"url(#t)")+`<g clip-path="url(#f)">${avP("M252 84C244 140 250 200 216 280L280 280 280 84Z",tk,'opacity=".28"')}<ellipse cx="159" cy="213" rx="24" ry="16" fill="url(#y)"/><ellipse cx="241" cy="213" rx="24" ry="16" fill="url(#y)"/></g>`;
 const M=renk(METAL,s.metal),bas=`<g transform="rotate(${ACI[s.aci][1]} 200 300)">`,det=Object.keys(DETAY).filter(k=>s.det.includes(k)).map(k=>DETAY[k][1](t)).join("");
 let out=`<defs>${defs}</defs><g transform="scale(.5)"><rect width="400" height="400" fill="url(#z)"/>${SAHNE[s.sahne][1](z)}<circle cx="150" cy="130" r="200" fill="url(#i)"/><g transform="translate(200 ${yk?226:210}) scale(${yk?1.1:.95}) translate(-200 -200)">${bas}${kes&&S[0]==="At kuyruğu"?avP("M244 196C300 196 318 240 312 296 306 322 292 330 276 336 286 296 268 262 236 244Z","url(#q)"):kc(h.arka)}</g><g transform="translate(0 -14)">${boyun}${K[1](c1,c2)}${h.ortu?"":KOLYE[s.kolye][1](M)}</g>${bas}${kulak}${yuz}${det}${ciz_goz(s,t)}${ciz_kas(s,kasr)}${ciz_burun(s,t)}${SAKAL[s.sakal][1](bc)}${ciz_agiz(s,t)}${BIYIK[s.biyik][1](bc)}${s.gozluk===8?GOZLUK[8][1](renk(METAL,s.gozlukr)):""}${kc(h.on)}${h.ortu?"":KUPE[s.kupe][1](M)}${s.gozluk&&s.gozluk!==8?GOZLUK[s.gozluk][1](renk(METAL,s.gozlukr)):""}${sap[1](sc)}</g>${h.once||""}${POZ[s.poz][1]({t,c:K[0]==="Salopet"?c2:c1,k:KISA.has(K[0])})}</g></g>`;
 if(!tek)return out;
 const n="a"+(++sayac).toString(36)+"_";
 return out.replace(/ id="(\w+)"/g,(_,i)=>` id="${n}${i}"`).replace(/url\(#(\w+)\)/g,(_,i)=>`url(#${n}${i})`)}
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
