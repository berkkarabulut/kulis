# Her videonun zaman çizelgesini, html'ini ve ses olaylarını kurar. Kullanım: python3 kur.py v1|v2|v3
import json,sys,shutil,os
V=sys.argv[1];D=f"/tmp/b2/{V}";HERE=os.path.dirname(os.path.abspath(__file__))
M=json.load(open(f"{D}/man.json"))
shutil.copy(f"{HERE}/motor.js",D);shutil.copy(f"{HERE}/stil.css",D);shutil.copy("/home/claude/kulis/icons/logo.svg",D)
DUR={"yaz":.075,"gonder":1.2,"yaziyor":1.3,"durdu":.6,"geldi":2.4,"goruldu":1.3}
seq=[];taps=[];sfx=[];keys=[]
def put(t,f,cross=False):seq.append([round(t,3),f,cross])
def chat(t,items,last_hold=None):
  for j,x in enumerate(items):
    k=x["k"]
    if k=="yaz":
      put(t,x["f"]);keys.append(t);t+=DUR["yaz"]
      if x["ch"]==1:pass
      continue
    if k=="gonder":
      g=x["go"];taps.append([round(t-.05,3),g[0],g[1]]);t+=.08;put(t,x["f"]);sfx.append(["giden",t]);t+=DUR[k];continue
    put(t,x["f"],k in("goruldu",))
    if k=="geldi":sfx.append(["gelen",t])
    t+=DUR.get(k,2.4)
  return t
caps=[];tag=[];extra={}
if V=="v1":
  lock=dict(date="Cumartesi, 19 Aralık",time="01:47",until=5.0,ntf=[dict(t=-.7,top=700,ago="şimdi",title="mavimerdiven itirafına yorum yaptı",body="söyleme tahmin edicem")])
  sfx.append(["mesaj",.1])
  caps+= [dict(text="Gece 01:47.",top=1240,a=1.7,b=4.9),dict(sub=1,text="Bir yabancı, onun sırrına yorum yazdı.",top=1345,a=2.3,b=4.9)]
  byk={x["k"]:x for x in M if x["k"] in("yorum","istek_liste","istek_ac","sohbet")}
  put(0,byk["yorum"]["f"]);put(9.4,byk["istek_liste"]["f"],True);put(12.4,byk["istek_ac"]["f"],True);put(15.6,byk["sohbet"]["f"],True)
  taps+= [[12.0]+byk["istek_liste"]["tap"],[15.2]+byk["istek_ac"]["tap"]];sfx.append(["istek",9.4])
  caps+= [dict(text="Sadece bir sır yazmıştı.",top=300,a=5.5,b=9.2),dict(sub=1,text="Hangi şarkıyla uyuduğunu kimse bilmiyordu.",top=408,a=6.0,b=9.2),
          dict(text="Üç tahmin hakkı istedi.",top=300,a=9.7,b=15.2),dict(sub=1,text="İsteği açtığını karşı taraf görmez.",top=408,a=10.3,b=15.2)]
  rest=[x for x in M if x["k"] not in("yorum","istek_liste","istek_ac","sohbet")]
  E=chat(17.2,rest)
  last=[x for x in M if x["k"]=="geldi"][-1]
  # sohbet içi yazılar: ikinci tahminden sonra / üçüncüyü beklerken
  ge=[s for s in seq if s[1]==last["f"]][0][0]
  g2=[s for s in seq if s[1]==[x for x in M if x["k"]=="geldi"][1]["f"]][0][0]
  caps+= [dict(text="Yaklaşıyordu.",top=300,a=g2+.3,b=g2+3.6),dict(text="Uzun uzun yazdı…",top=300,a=ge-3.9,b=ge-.3),
          dict(text="Üçüncü tahmin doğru muydu?",top=300,a=ge+1.6,b=ge+5.4)]
  extra["blur"]=dict(t=ge+1.0,r=last["bb"])
  cur=ge+4.6  # perde kapanıyor
  extra["curtain"]=dict(a=cur,o0=1,o1=0,ta=cur,tb=cur+2.2,fadeTo=.6)
  caps+= [dict(text="Cevabı sadece<br>ikisi biliyor.",top=820,a=cur+2.0,b=cur+5.6)]
  phone=[dict(a=5.0,b=cur+2.0,T=480,S=.92)]
  Ca=cur+6.0
  caps+= [dict(text="Sen de bir sır bırak.<br>Bakalım kim tahmin edecek.",top=360,a=Ca,b=Ca+7.2,size=70)]
elif V=="v2":
  lock=dict(date="Cumartesi, 19 Aralık",time="03:04",until=5.0,ntf=[dict(t=-.7,top=700,ago="şimdi",title="Eşleştiniz! 🌙",body="Balkonda çay içen biriyle eşleştin.")])
  sfx.append(["mesaj",.1])
  caps+= [dict(text="Gece 03:04.",top=1240,a=1.7,b=4.9),dict(sub=1,text="Şehir uyurken iki kişi uyanıktı.",top=1345,a=2.3,b=4.9)]
  es=[x for x in M if x["k"]=="eslesti"][0];so=[x for x in M if x["k"]=="sohbet"][0]
  put(0,es["f"]);put(10.0,so["f"],True);taps.append([9.6]+es["tap"])
  caps+= [dict(text="İkisi de balkondaydı.",top=300,a=5.5,b=9.8),dict(sub=1,text="Ama birbirlerini hiç görmemişlerdi.",top=408,a=6.1,b=9.8)]
  rest=[x for x in M if x["k"] not in("eslesti","sohbet")]
  cut=[i for i,x in enumerate(rest) if x.get("t")=="bi gökyüzüne baksana"][0]+1
  E1=chat(11.2,rest[:cut])
  gs=[s[0] for s in seq if s[1] in [x["f"] for x in rest if x["k"]=="geldi"]]
  caps+= [dict(text="Şehrini söylemedi.",top=300,a=gs[1]-1.2,b=gs[1]+2.4),dict(text="O da sormadı.",top=300,a=gs[2]-.2,b=gs[2]+2.6)]
  S0=E1-.3
  K1=S0+4.4
  caps+= [dict(text="İkisi de başını kaldırdı.",top=380,a=S0+1.0,b=S0+4.0)]
  P2=K1+2.6
  E2=chat(P2+.9,rest[cut:])
  ik=seq[-1][0];sfx.append(["gelen",ik+.05])
  caps+= [dict(text="Aynı saniyede yazdılar.",top=300,a=ik+.4,b=ik+4.0)]
  S1=ik+4.2
  extra["gok"]=dict(araliklar=[[S0,P2+.4,0,1],[S1,S1+7.0,.2,.42]],kayan=K1)
  phone=[dict(a=5.0,b=S0+.7,T=480,S=.92),dict(a=P2,b=S1+.7,T=480,S=.92)]
  caps+= [dict(text="Farklı şehirler.",top=300,a=S1+1.0,b=S1+6.6),dict(text="Aynı gökyüzü.",top=400,a=S1+2.2,b=S1+6.6,size=92)]
  Ca=S1+6.8
  caps+= [dict(text="Belki o da<br>şu an uyanık.",top=360,a=Ca,b=Ca+7.2,size=76)]
else:
  lock=dict(date="Pazar, 13 Aralık",time="22:10",until=5.0,ntf=[dict(t=-.7,top=700,ago="şimdi",title="mavimerdiven",body="itirafını okudum ben de her akşam 10 gibi camdayım 😄")])
  sfx.append(["mesaj",.1])
  caps+= [dict(text="Her akşam 22:10.",top=1240,a=1.7,b=4.9),dict(sub=1,text="Bir akşam biri ona cevap verdi.",top=1345,a=2.3,b=4.9)]
  gece=[x for x in M if x["k"]=="gece"];t=5.0
  days=["1. AKŞAM · PAZAR","1. AKŞAM · PAZAR","1. AKŞAM · PAZAR","2. AKŞAM · PAZARTESİ","2. AKŞAM · PAZARTESİ","4. AKŞAM · ÇARŞAMBA","4. AKŞAM · ÇARŞAMBA","6. AKŞAM · CUMA","6. AKŞAM · CUMA"]
  dstart={}
  for i,x in enumerate(gece):
    put(t,x["f"],i>0);sfx.append(["gelen" if i%3!=1 else "giden",t] if i>0 else ["gelen",t])
    dstart.setdefault(days[i],t);t+=2.7 if i else 3.2
  keysd=list(dstart.items())
  for j,(n,a) in enumerate(keysd):
    b=keysd[j+1][1] if j+1<len(keysd) else t
    tag.append(dict(t=n,a=a,b=b))
  extra["moon"]=[a for _,a in keysd]
  caps+= [dict(text="Hiç kaçırmadılar.",top=395,a=keysd[2][1]+.4,b=keysd[3][1]),dict(text="Ne isim vardı, ne yüz.",top=395,a=keysd[3][1]+.4,b=t)]
  rest=[x for x in M if x["k"] in("yaziyor","durdu","geldi")]
  t7=t;E=chat(t,rest)
  tag.append(dict(t="7. AKŞAM · CUMARTESİ",a=t7,b=E+.6))
  pr=[x for x in M if x["k"]=="perde"][0];put(E,pr["f"],True);sfx.append(["istek",E])
  extra["hover"]=dict(a=E+1.4,b=E+7.6,ok=pr["ok"],no=pr["no"])
  caps+= [dict(text="Karar onun.",top=300,a=E+1.2,b=E+7.6),dict(sub=1,text="Perde, ikiniz de isteyince açılır.",top=408,a=E+1.8,b=E+7.6)]
  cur=E+7.8
  extra["curtain"]=dict(a=cur,o0=0,o1=.1,ta=cur+1.0,tb=cur+6.0,fadeTo=.6,leak=1)
  phone=[dict(a=5.0,b=cur+.4,T=480,S=.92)]
  caps+= [dict(text="Sen olsan<br>açar mıydın?",top=820,a=cur+.8,b=cur+6.0,size=92,koyu=1)]
  Ca=cur+6.4
  caps+= [dict(text="Karar hep senin.",top=380,a=Ca,b=Ca+7.2,size=84)]
DUR_T=round(Ca+11.6,2)
cfg=dict(dur=DUR_T,lock=lock,seq=seq,taps=taps,caps=caps,phone=phone,close=Ca,tag=tag or None,**{k:v for k,v in extra.items() if k in("blur",)})
html=f"""<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><link rel="stylesheet" href="stil.css"></head><body>
<script>window.CFG={json.dumps(cfg,ensure_ascii=False)};const EX={json.dumps(extra,ensure_ascii=False)};</script>
<script src="fx.js"></script><script src="gok.js"></script><script src="motor.js"></script></body></html>"""
open(f"{D}/reel.html","w").write(html)
json.dump(dict(dur=DUR_T,sfx=sfx,keys=keys,jingle=round(Ca+1.0,2)),open(f"{D}/ses.json","w"))
shutil.copy(f"{HERE}/fx.js",D);shutil.copy(f"{HERE}/gok.js",D)
print(V,"süre",DUR_T,"kapanış",round(Ca,1),"kare",len(seq))
