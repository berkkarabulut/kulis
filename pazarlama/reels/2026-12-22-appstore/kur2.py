# Fotoğraflı sürümler (v2b, v3b). Fotoğraflar <D>/foto/*.jpg. python3 kur2.py v2b|v3b -> /tmp/b3/<v>/reel.html + ses.json. Kurallar 19 Aralık setiyle aynı (telefonun üstünde yazı yok, site sesleri).
import json,sys,shutil,os
V=sys.argv[1];D=f"/tmp/b3/{V}";HERE=os.path.dirname(os.path.abspath(__file__));M=json.load(open(f"{D}/man.json"))
for f in("motor.js","stil.css","fx.js","foto.js"):shutil.copy(f"{HERE}/{f}",D)
shutil.copy("/home/claude/kulis/icons/logo.svg",D)
CAM=dict(metro1=dict(vp=[1.22,.636],p=[[0,.33],[.48,.45],[.49,.47],[.46,.58],[.42,.66],[.40,.74],[.27,.76],[.22,.66],[.18,.54],[.08,.485],[0,.48]]),metro2=dict(vp=[1.58,.51],p=[[0,.31],[.63,.39],[.63,.46],[.58,.52],[.54,.6],[0,.645]]),ikisi=dict(vp=[1.19,.74],p=[[0,.42],[.66,.6],[.63,.69],[.58,.77],[.32,.81],[.31,.70],[.22,.64],[.12,.65],[.06,.72],[0,.74]]))
seq=[];taps=[];sfx=[];keys=[];caps=[];dim=[];extra={};PT,PS=280,.95;zoomc=None
def put(t,f,x=False):seq.append([round(t,3),f,x])
def ses(ad,t,g=1.):
  if ad=="mesaj" and any(a=="mesaj" and abs(b-t)<1.5 for a,b,_ in sfx):return
  sfx.append([ad,round(t,3),g])
L=lambda text,**k:dict(text=text,**k)
def ara(t,lines,dur=3.2,top=760):
  dim.append([round(t,3),round(t+dur,3)]);y=top
  for i,l in enumerate(lines):
    d=dict(l);d.setdefault("top",y);d["a"]=t+.45+i*.7;d["b"]=t+dur-.25;caps.append(d);y=d["top"]+(70 if d.get("sub") else int(d.get("size",78)*1.45))+(int(d.get("size",78)*1.1) if "<br>" in d["text"] else 0)
  return t+dur
B=lambda k,**w:[x for x in M if x["k"]==k and all(x.get(a)==b for a,b in w.items())]
def yakin(a,b,g):
  x,y,w,h=g["kutu"];return dict(a=round(a,2),b=round(b,2),cx=x+w/2,cy=y+h/2,z=1.2,r=[x-4,y-4,w+8,h+8])
def yaz(t,k,hiz,**w):
  for x in B(k,**w):put(t,x["f"]);keys.append(round(t,3));t+=hiz
  return t
def dizi(t,items,h=2.5):
  for x in items:
    k=x["k"]
    if k=="yaz":put(t,x["f"]);keys.append(round(t,3));t+=.075
    elif k=="gonder":
      t+=.45;taps.append([round(t-.05,3)]+x["go"]);put(t+.08,x["f"]);t+=1.3
    elif k=="yaziyor":put(t,x["f"]);t+=1.2
    elif k in("yorum","geldi"):put(t,x["f"],k=="yorum");ses("mesaj",t);t+=x.get("sure",h)
  return t
if V=="v1b":
  T=7.4;extra["home"]=dict(ad=1.0,haric=4.3,tap=T,ac=9.6,bit=12.6)
  caps+=[L("Her uygulamada<br>adın görünüyor.",top=350,a=.15,b=4.1,size=84),L("Birinde görünmüyor.",top=400,a=4.5,b=T+.3,size=84)]
  taps.append([T,0,0]);extra["tap0"]=[428,1120];ses("perde",9.3,.9);ses("isilti",T+.2,.5)
  put(0,B("akis")[0]["f"]);put(12.6,B("itiraf_bos")[0]["f"],True);t=yaz(13.2,"itiraf_yaz",.062);s=B("itiraf_son")[0];put(t,s["f"]);t+=.8;taps.append([t]+s["go"]);put(t+.35,B("gonderi")[0]["f"],True);zoomc=yakin(t+.9,t+4.7,B("gonderi")[0])
  t=ara(t+4.8,[L("Altında Elif yazmıyor."),L("Takma adı yazıyor.",sub=1)],3.0)
  r=[x for x in M if x["k"] in("yorum","yaz","gonder")];t=dizi(t+.4,r,2.5)
  t=ara(t+.1,[L("Kimse adını sormadı."),L("Ama anladılar.",size=92)],3.6)
  cur=t;extra["curtain"]=dict(a=cur,b=cur+1.9,fadeTo=.55);ses("perde",cur,.7);phone=[dict(a=9.0,b=cur+1.6)]
  Ca=cur+2.0;caps+=[L("Burada adın görünmez.<br>İçinden geçen görünür.",top=350,a=Ca,b=Ca+7.2,size=70)];MU=dict(f="m1.mp3",off=8.0,g=.62)
elif V=="v2b":
  caps+=[L("Bu sabah metroda<br>biri ağlıyordu.",top=345,a=.15,b=3.3,size=80),L("Çantamda peçete vardı.<br>Uzatamadım.",top=345,a=3.6,b=7.0,size=80)]
  g=B("gonderi")[0];put(0,g["f"]);zoomc=dict(a=7.9,b=12.6,cx=g["kutu"][0]+g["kutu"][2]/2,cy=g["kutu"][1]+g["kutu"][3]/2,z=1.2,r=[g["kutu"][0]-4,g["kutu"][1]-4,g["kutu"][2]+8,g["kutu"][3]+8])
  so=[i for i,x in enumerate(M) if x["k"]=="sohbet"][0];r=[dict(x) for x in M[1:so]]
  t=dizi(13.0,r[:-1],2.6);t+=1.0;put(t,r[-1]["f"],True);ses("mesaj",t);ob=t
  t=ara(t+1.9,[L("“O bendim.”",size=124,top=350),L("Aynı vagonda iki yabancı.",sub=1,top=520)],3.4)
  put(t,M[so]["f"],True);t=dizi(t+.8,M[so+1:],2.2);S0=t-.2
  extra["foto"]=[dict(src="metro1",cam=CAM["metro1"],a=0,b=4.0,ilk=1,cik=.7,z=[1.04,1.13],p=[.5,.6,.5,.75],tren="gece"),dict(src="metro2",cam=CAM["metro2"],a=3.3,b=7.7,gir=.7,z=[1.12,1.04],p=[.4,.6,.55,.6],tren="gece"),dict(src="ikisi",cam=CAM["ikisi"],a=ob+1.9,b=ob+5.5,z=[1.03,1.10],p=[.5,.5,.5,.6],tren="gece"),dict(src="sabah1",a=S0,b=S0+4.4,cik=.7,z=[1.12,1.04],p=[.5,.7,.5,.6],tren="gun"),dict(src="sabah2",a=S0+3.7,b=S0+9.2,gir=.7,z=[1.03,1.16],p=[.5,.6,.5,.65],tren="gun")]
  extra["arka"]=[dict(src="metro1",a=6.8,b=S0+.9,guc=.5,flu=7)]
  caps+=[L("Ertesi sabah, 08:12.",top=385,a=S0+.8,b=S0+3.7,size=84),L("Peçete bu sefer<br>elindeydi.",top=345,a=S0+4.0,b=S0+7.6,size=80)]
  cur=S0+7.4;extra["curtain"]=dict(a=cur,b=cur+1.8,fadeTo=.55);ses("perde",cur,.7);phone=[dict(a=7.0,b=S0+.8)]
  caps+=[L("Sence aldı mı?",top=830,a=cur+1.7,b=cur+4.3,size=100,koyu=1)]
  Ca=cur+4.5;caps+=[L("İçinde kalanı yaz.<br>Belki okuyan odur.",top=350,a=Ca,b=Ca+7.2,size=74)];MU=dict(f="m2.mp3",off=0,g=.85);ses("metro",0,.55);extra["metroses"]=[[0,7.8],[S0,cur+1.5]]
else:
  caps+=[L("Gece 02:13.",top=350,a=.1,b=3.3,size=120),L("Parmağın yine onun adında.",sub=1,top=515,a=.6,b=3.3)]
  put(0,B("o_bos")[0]["f"]);t=4.3
  for j,(h,d) in enumerate([(.1,.55),(.085,.6),(.07,.75),(.1,.9)]):
    t=yaz(t,"o_yaz",h,j=j);put(t,B("o_dur",j=j)[0]["f"]);t+=d;t=yaz(t,"o_sil",.045,j=j)+.35
  put(t,B("o_son")[0]["f"]);t=ara(t+.3,[L("Dört kere yazdın.",size=88),L("Dört kere sildin.",size=88)],3.3)
  H0=t-.3;extra["harf"]=dict(a=H0,b=H0+6.6,topla=H0+2.1,kaynak="özledim uyuyor musun bugün bizim şarkı çaldı neyse",hedef=["Gece ikide sana","yazıp yazıp siliyorum."],seffaf=1,kx=430,ky=1570);ses("parilti",H0+.1,.7);ses("isilti",H0+3.4,.5)
  R=H0+6.0;s=B("itiraf_son")[0];put(H0+.5,s["f"]);taps.append([R+1.5]+s["go"]);put(R+1.85,B("gonderi")[0]["f"],True);zoomc=yakin(R+2.4,R+5.8,B("gonderi")[0])
  r=[x for x in M if x["k"] in("yorum","yaz","gonder")];t=dizi(R+6.2,r,2.3)
  SB=t+.1;t=ara(t+.1,[L("O mesaj hiç gitmedi.",top=350),L("İçinde de kalmadı.",size=92,top=465)],4.0)
  extra["foto"]=[dict(src="yatak1",a=0,b=3.9,ilk=1,cik=.7,z=[1.03,1.13],p=[.5,.7,.5,.6],ekran=[415,1420]),dict(src="yatak2",a=H0-.2,b=H0+6.6,gir=.7,cik=.7,z=[1.12,1.03],p=[.5,.8,.5,.5],koyu=.12,ekran=[430,1620]),dict(src="safak",a=SB+.1,b=t+1.8,z=[1.12,1.03],p=[.5,.6,.5,.6],buhar=[.6,.635])]
  extra["arka"]=[dict(src="cam",a=3.0,b=H0+.6,guc=.75,flu=3,yagmur=1),dict(src="cam",a=H0+5.7,b=SB+1.0,guc=.75,flu=3,yagmur=1)]
  cur=t;extra["curtain"]=dict(a=cur,b=cur+1.9,fadeTo=.55);ses("perde",cur,.7);phone=[dict(a=3.2,b=H0+.6),dict(a=R-.3,b=cur+1.6)]
  Ca=cur+2.0;caps+=[L("Gönderemediğin mesajı<br>buraya bırak.",top=350,a=Ca,b=Ca+7.2,size=74)];MU=dict(f="m3.mp3",off=round(max(0,27-(H0+3.4)),2),g=.6)
for p in phone:p.setdefault("T",PT);p.setdefault("S",PS)
DUR=round(Ca+11.6,2);cfg=dict(zoom=zoomc,dur=DUR,lock=None,seq=seq,taps=taps,caps=caps,phone=phone,close=Ca,dim=dim)
open(f"{D}/reel.html","w").write(f"""<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><link rel="stylesheet" href="stil.css"></head><body><script>window.PERDE_ALT=1935;window.CFG={json.dumps(cfg,ensure_ascii=False)};const EX={json.dumps(extra,ensure_ascii=False)};window.EX0=EX.tap0;</script><script src="fx.js"></script><script src="foto.js"></script><script src="motor.js"></script></body></html>""")
json.dump(dict(dur=DUR,sfx=sfx,keys=keys,jingle=round(Ca+1.0,2),muzik=MU,metro=extra.get("metroses")),open(f"{D}/ses.json","w"))
print(V,"süre",DUR,"kapanış",round(Ca,1),"ses",len(sfx),{k:(v if not isinstance(v,dict) else {a:b for a,b in v.items() if a not in("kaynak","hedef")}) for k,v in extra.items() if k not in("tap0","foto","arka")},"ara",dim)
