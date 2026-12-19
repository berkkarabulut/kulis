# Her videonun zaman çizelgesini, html'ini ve ses olaylarını kurar. Kullanım: python3 kur.py v1|v2|v3
# Kural (Berk, 19 Aralık): telefonun üstünde yazı yok. Anlatıcı yazısı gelince sohbet durur, telefon kararır, yazı ortada tek başına okunur ("ara").
# Sesler sitedekiyle aynı: gelen mesaj = src/ses/mesaj.mp3 (0.9), istek / perde isteği = istek.mp3 (0.8), kendi mesajında ses yok, en sık 1,5 sn'de bir.
import json,sys,shutil,os
V=sys.argv[1];D=f"/tmp/b2/{V}";HERE=os.path.dirname(os.path.abspath(__file__))
M=json.load(open(f"{D}/man.json"))
for f in("motor.js","stil.css","fx.js","gok.js"):shutil.copy(f"{HERE}/{f}",D)
shutil.copy("/home/claude/kulis/icons/logo.svg",D)
DUR={"yaz":.075,"gonder":1.2,"yaziyor":1.3,"durdu":.6,"geldi":2.5,"goruldu":1.3}
seq=[];taps=[];sfx=[];keys=[];caps=[];dim=[];extra={}
PT,PS=280,.95   # telefon: üst 280 px, ölçek .95 (başlık üst güvenli sınırın altında, yazı kutusu alt sınırda)
def put(t,f,cross=False):seq.append([round(t,3),f,cross])
def ses(ad,t):
  if ad=="mesaj" and any(a=="mesaj" and abs(b-t)<1.5 for a,b in sfx):return
  sfx.append([ad,round(t,3)])
def chat(t,items):
  for x in items:
    k=x["k"]
    if k=="yaz":put(t,x["f"]);keys.append(round(t,3));t+=DUR["yaz"];continue
    if k in("gonder","ikisi"):
      g=x["go"];taps.append([round(t-.05,3),g[0],g[1]]);t+=.08;put(t,x["f"])
      if k=="ikisi":ses("mesaj",t+.05)
      t+=DUR["gonder"] if k=="gonder" else 2.2;continue
    put(t,x["f"],k=="goruldu")
    if k=="geldi":ses("mesaj",t)
    t+=DUR.get(k,2.5)
  return t
def ara(t,lines,dur=3.4,top=760):
  """sohbet durur, telefon kararır, yazı ortada okunur"""
  dim.append([round(t,3),round(t+dur,3)])
  y=top
  for i,l in enumerate(lines):
    d=dict(l);d.setdefault("top",y);d["a"]=t+.5+i*.5;d["b"]=t+dur-.3;caps.append(d)
    y=d["top"]+(70 if d.get("sub") else int(d.get("size",78)*1.45))+(int(d.get("size",78)*1.1) if "<br>" in d["text"] else 0)
  return t+dur
def bul(k,**kw):return [x for x in M if x["k"]==k and all(x.get(a)==b for a,b in kw.items())]
L=lambda text,**kw:dict(text=text,**kw)
def zoom(a,b,box):
  """itirafa yaklaş ve mercan çerçeveyle vurgula (Berk, 19 Aralık: her videoda itiraf belli olsun)"""
  x,y,w,h=box;z=min(1.6,820/(w*640/390*PS));extra["zoom"]=dict(a=a,b=b,cx=x+w/2,cy=y+h/2,z=round(z,3),r=[x-10,y-10,w+20,h+20])
if V=="v1":
  lock=dict(date="Cumartesi, 19 Aralık",time="01:47",until=5.0,ntf=[dict(t=-.7,top=700,ago="şimdi",title="mavimerdiven itirafına yorum yaptı",body="söyleme tahmin edicem")])
  ses("mesaj",.1)
  caps+=[L("Gece 01:47.",top=1240,a=1.7,b=4.9),L("Bir yabancı, onun sırrına yorum yazdı.",sub=1,top=1345,a=2.3,b=4.9)]
  yo=bul("yorum")[0];put(0,yo["f"]);zoom(5.4,10.0,yo["kutu"]);t=ara(10.3,[L("Sadece bir sır yazmıştı."),L("Hangi şarkıyla uyuduğunu kimse bilmiyordu.",sub=1)])
  il=bul("istek_liste")[0];ia=bul("istek_ac")[0]
  put(t+.2,il["f"],True);ses("istek",t+.2);taps.append([t+2.2]+il["tap"]);put(t+2.5,ia["f"],True);taps.append([t+5.0]+ia["tap"]);put(t+5.4,bul("sohbet")[0]["f"],True)
  rest=[x for x in M if x["k"] not in("yorum","istek_liste","istek_ac","sohbet")]
  c1=[i for i,x in enumerate(rest) if x.get("t")=="hmm içinde yağmur geçiyo"][0]+1
  t=chat(t+6.8,rest[:c1]);t=ara(t+.2,[L("Yaklaşıyordu.")],2.8)
  t=chat(t+.4,rest[c1:])
  ge=seq[-1][0];last=rest[-1]
  extra["blur"]=dict(t=ge+1.4,r=last["bb"])
  t=ara(ge+2.8,[L("Üçüncü tahmin<br>doğru muydu?",size=86)],3.6)
  cur=t+.2;extra["curtain"]=dict(a=cur,o0=1,o1=0,ta=cur,tb=cur+2.2,fadeTo=.6)
  phone=[dict(a=5.0,b=cur+2.0)]
  caps+=[L("Cevabı sadece<br>ikisi biliyor.",top=820,a=cur+2.0,b=cur+5.6,koyu=1)]
  Ca=cur+6.0
  caps+=[L("Senin de bir sırrın var, biliyoruz.<br>Gel, bakalım kim bilecek.",top=360,a=Ca,b=Ca+7.2,size=68)]
elif V=="v2":
  lock=dict(date="Cumartesi, 19 Aralık",time="03:04",until=5.0,ntf=[dict(t=-.7,top=700,ago="şimdi",title="Eşleştiniz! 🌙",body="Balkonda çay içen biriyle eşleştin.")])
  ses("mesaj",.1)
  caps+=[L("Gece 03:04.",top=1240,a=1.7,b=4.9),L("Şehir uyurken iki kişi uyanıktı.",sub=1,top=1345,a=2.3,b=4.9)]
  es=bul("eslesti")[0];put(0,es["f"]);taps.append([8.4]+es["tap"]);put(8.8,bul("sohbet")[0]["f"],True)
  rest=[x for x in M if x["k"] not in("eslesti","sohbet")]
  c1=[i for i,x in enumerate(rest) if x.get("t")=="sen de söyleme böyle daha güzel"][0]+1
  c2=[i for i,x in enumerate(rest) if x.get("t")=="bi gökyüzüne baksana"][0]+1
  zoom(9.4,14.4,bul("sohbet")[0]["kutu"])
  t=chat(14.8,rest[:c1]);t=ara(t+.2,[L("İsim yok. Şehir yok."),L("Sadece aynı saatte uyanıklar.",sub=1)],3.4)
  t=chat(t+.4,rest[c1:c2])
  S0=t-.3;K1=S0+4.4
  caps+=[L("İkisi de başını kaldırdı.",top=380,a=S0+1.0,b=S0+4.0)]
  P2=K1+2.4
  t=chat(P2+.9,rest[c2:]);ik=seq[-1][0]
  t=ara(ik+2.4,[L("Aynı saniyede yazdılar.")],3.0)
  S1=t
  extra["gok"]=dict(araliklar=[[S0,P2+.4,0,1],[S1,S1+6.6,.2,.42]],kayan=K1)
  phone=[dict(a=5.0,b=S0+.7),dict(a=P2,b=S1+.7)]
  caps+=[L("Farklı şehirler.",top=300,a=S1+1.0,b=S1+6.2),L("Aynı gökyüzü.",top=400,a=S1+2.2,b=S1+6.2,size=92)]
  Ca=S1+6.4
  caps+=[L("Şu an bir yerde biri<br>senin baktığın yıldıza bakıyor.",top=360,a=Ca,b=Ca+7.2,size=68)]
else:
  lock=dict(date="Pazar, 13 Aralık",time="22:10",until=5.0,ntf=[dict(t=-.7,top=700,ago="şimdi",title="mavimerdiven",body="itirafını okudum ben de her akşam 10 gibi camdayım 😄")])
  ses("mesaj",.1)
  caps+=[L("Her akşam 22:10.",top=1240,a=1.7,b=4.9),L("Bir akşam biri ona cevap verdi.",sub=1,top=1345,a=2.3,b=4.9)]
  g=bul("gece");zoom(5.4,10.0,g[0]["kutu"]);t=10.2;moon=[5.0]
  gunler=[(0,3,None),(3,5,("2. akşam","Pazartesi · 22:10")),(5,7,("4. akşam","Hiç kaçırmadılar.")),(7,9,("6. akşam","Ne isim vardı, ne yüz."))]
  for a,b,baslik in gunler:
    if baslik:moon.append(t);t=ara(t,[L(baslik[0],size=104),L(baslik[1],sub=1)],2.6,top=720)
    for i in range(a,b):
      put(t+.15,g[i]["f"],True)
      if i>0 and i%3!=1:ses("mesaj",t+.15)
      t+=2.65
  moon.append(t);t=ara(t,[L("7. akşam",size=104),L("Cumartesi · 22:10",sub=1)],2.6,top=720)
  extra["moon"]=moon
  t=chat(t+.3,[x for x in M if x["k"] in("yaziyor","durdu","geldi")])
  pr=bul("perde")[0];put(t,pr["f"],True);ses("istek",t)
  extra["hover"]=dict(a=t+1.4,b=t+5.6,ok=pr["ok"],no=pr["no"])
  t=ara(t+5.8,[L("Karar onun."),L("Perde, ikiniz de isteyince açılır.",sub=1)],3.6)
  cur=t+.1
  extra["curtain"]=dict(a=cur,o0=0,o1=.1,ta=cur+1.0,tb=cur+6.0,fadeTo=.6,leak=1)
  phone=[dict(a=5.0,b=cur+.4)]
  caps+=[L("Sen olsan<br>açar mıydın?",top=820,a=cur+.8,b=cur+6.0,size=92,koyu=1)]
  Ca=cur+6.4
  caps+=[L("Her şey bir akşam başlar.<br>Seninki bu akşam olsun.",top=360,a=Ca,b=Ca+7.2,size=72)]
for p in phone:p.setdefault("T",PT);p.setdefault("S",PS)
DUR_T=round(Ca+11.6,2)
cfg=dict(zoom=extra.get("zoom"),dur=DUR_T,lock=lock,seq=seq,taps=taps,caps=caps,phone=phone,close=Ca,dim=dim,**({"blur":extra["blur"]} if "blur" in extra else {}))
html=f"""<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><link rel="stylesheet" href="stil.css"></head><body>
<script>window.CFG={json.dumps(cfg,ensure_ascii=False)};const EX={json.dumps(extra,ensure_ascii=False)};</script>
<script src="fx.js"></script><script src="gok.js"></script><script src="motor.js"></script></body></html>"""
open(f"{D}/reel.html","w").write(html)
json.dump(dict(dur=DUR_T,sfx=sfx,keys=keys,jingle=round(Ca+1.0,2)),open(f"{D}/ses.json","w"))
print(V,"süre",DUR_T,"ara",len(dim),"ses",len(sfx))
