# Her videonun zaman çizelgesini, html'ini ve ses olaylarını kurar. Kullanım: python3 kur.py v1|v2|v3
# Kural (Berk, 19 Aralık): telefonun üstünde yazı yok. Anlatıcı yazısı gelince sohbet durur, telefon kararır, yazı ortada tek başına okunur ("ara").
# Sesler sitedekiyle aynı: gelen mesaj = src/ses/mesaj.mp3 (0.9), istek / perde isteği = istek.mp3 (0.8), kendi mesajında ses yok, en sık 1,5 sn'de bir.
import json,sys,shutil,os
V=sys.argv[1];D=f"/home/claude/is/topuk/{V}";HERE=os.path.dirname(os.path.abspath(__file__))
M=json.load(open(f"{D}/man.json"))
for f in("motor.js","stil.css","fx.js"):shutil.copy(f"{HERE}/{f}",D)
shutil.copy("/home/claude/kulis/icons/logo.svg",D)
DUR={"yaz":.048,"gonder":.75,"yaziyor":.85,"durdu":.12,"geldi":1.65,"goruldu":.6}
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
lock=dict(date="Cumartesi, 2 Ocak",time="02:04",until=4.2,ntf=[dict(t=-.7,top=700,ago="şimdi",title="sessizadim itirafına yorum yaptı",body="ben de her gece 2'de topukluyla yürüyorum 😅")])
ses("mesaj",.1)
caps+=[L("Gece 2.",top=1240,a=1.3,b=4.1),L("Üst kattan yine topuk sesi geliyor.",sub=1,top=1345,a=2.0,b=4.1)]
yo=bul("yorum")[0];put(0,yo["f"]);zoom(4.5,8.9,yo["kutu"]);put(9.2,bul("sohbet")[0]["f"],True)
rest=[x for x in M if x["k"] not in("yorum","sohbet")]
i1=[i for i,x in enumerate(rest) if x["k"]=="bekle"][0]
t=chat(10.0,rest[:i1]);X0=t+.1;X1=X0+4.7;extra["tavan"]=[X0,X1,X0+1.5,X0+2.05]
r2=rest[i1+1:];i2=[i for i,x in enumerate(r2) if x.get("t")=="noldu"][0]+1
i3=next(i for i,x in enumerate(r2) if i>i2 and x["k"]=="goruldu")+1
put(X0+.6,rest[i1]["f"]);t=chat(X1-.1,r2[:i3]);Y0=t+.1;Y1=Y0+6.6;extra["cephe"]=[Y0,Y1,Y0+2.6,Y0+3.15]
caps+=[L("Bir yıldır aralarında<br>sadece bir tavan varmış.",top=330,a=Y0+3.6,b=Y1-.3,size=74,koyu=1)]
t=chat(Y1-.1,r2[i3:])
Ca=t+1.0;phone=[dict(a=4.2,b=Ca+.3)]
caps+=[L("Kulis’te adın görünmez.<br>Topuk sesini bilemeyiz.",top=360,a=Ca+.2,b=Ca+7.2,size=72)]
for p in phone:p.setdefault("T",PT);p.setdefault("S",PS)
DUR_T=round(Ca+11.6,2)
cfg=dict(zoom=extra.get("zoom"),dur=DUR_T,lock=lock,seq=seq,taps=taps,caps=caps,phone=phone,close=Ca,dim=dim,**({"blur":extra["blur"]} if "blur" in extra else {}))
html=f"""<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><link rel="stylesheet" href="stil.css"></head><body>
<script>window.CFG={json.dumps(cfg,ensure_ascii=False)};const EX={json.dumps(extra,ensure_ascii=False)};</script>
<script src="fx.js"></script><script src="motor.js"></script></body></html>"""
open(f"{D}/reel.html","w").write(html)
for q in("tavan","lamba","cephe"):shutil.copy(f"/home/claude/is/topuk/{q}.png",D)
json.dump(dict(tavan=extra["tavan"],cephe=extra["cephe"],Ca=Ca,dur=DUR_T,sfx=sfx,keys=keys,jingle=round(Ca+1.0,2)),open(f"{D}/ses.json","w"))
print(V,"süre",DUR_T,"ara",len(dim),"ses",len(sfx))
