# "Dört kere sildin", baştan sona yapay zekâ videosu. klip/s1..s4.mp4 (ElevenLabs, Kling 4.5, 1080p 5 sn) -> f/ kareleri + reel.html + ses.json
import json,os,shutil,subprocess,sys
D="/tmp/b3/v4";H=os.path.dirname(os.path.abspath(__file__));os.makedirs(D,exist_ok=True)
for f in("motor.js","fx.js","vid.js","stil.css"):shutil.copy(f"{H}/{f}",D)
shutil.copy("/home/claude/kulis/icons/logo.svg",D)
# ad, kaynak, kaynakta baş-son, sahnede başlangıç, sahnedeki süre
P=[("a","s1",0,3.45,0,3.9),("b","s2",0,5.0,3.5,7.6),("c","s1",3.45,5.0,10.7,3.0),("d","s3",.3,5.0,13.3,7.8),("f","s4",0,5.0,25.9,7.2)]
if "kare" in sys.argv:
  for ad,s,x,y,a,sr in P:
    o=f"{D}/f/{ad}";shutil.rmtree(o,ignore_errors=True);os.makedirs(o);k=sr/(y-x)
    subprocess.run(["ffmpeg","-v","error","-y","-ss",str(x),"-t",str(y-x),"-i",f"{D}/klip/{s}.mp4","-an","-vf",f"setpts=(PTS-STARTPTS)*{k:.4f},minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1,scale=1080:1920:flags=lanczos","-q:v","2",f"{o}/%05d.jpg"],check=True);print(ad,len(os.listdir(o)),flush=True)
n=lambda ad:max(1,len(os.listdir(f"{D}/f/{ad}"))) if os.path.isdir(f"{D}/f/{ad}") else 150
klip=[dict(ad=ad,a=a,b=a+sr,n=n(ad),gir=0 if a==0 else .8) for ad,_,_,_,a,sr in P]
klip.insert(4,dict(ad="d",a=20.3,b=26.8,n=n("d"),gir=.8,ters=1,flu=7,ust=.3));klip[1]["ust"]=.25;klip[2]["ust"]=.7;klip[5]["ust"]=.95
klip.sort(key=lambda k:k["a"])
adim=[];keys=[];t=3.95
for m,h,d in(("özledim",.09,.4),("uyuyor musun",.065,.42),("bugün bizim şarkı çaldı",.045,.52),("neyse",.1,.65)):
  for i in range(1,len(m)+1):adim.append([round(t,3),m[:i]]);keys.append(round(t,3));t+=h
  t+=d
  sil=min(.04,.45/len(m))
  for i in range(len(m)-1,-1,-1):adim.append([round(t,3),m[:i]]);keys.append(round(t,3));t+=sil
  t+=.16
print("yazma bitti",round(t,2))
L=lambda text,top,a,b,**k:dict(text=text,top=top,a=a,b=b,**k)
caps=[L("Gece 02:13.",350,-.8,3.4,size=120),L("Parmağın yine onun adında.",515,.2,3.4,sub=1),
 L("Dört kere yazdın.",400,11.1,14.1,size=88),L("Dört kere sildin.",520,11.9,14.1,size=88),
 L("O mesaj hiç gitmedi.",350,26.6,32.2,size=84),L("İçinde de kalmadı.",470,28.8,32.2,size=92),
 L("Gönderemediğin mesajı<br>buraya bırak.",350,33.8,41.0,size=74)]
HA=15.0;Ca=33.8
ex=dict(klip=klip,harf=dict(a=HA,b=21.3,topla=HA+1.7,kaynak="özledim uyuyor musun bugün bizim şarkı çaldı neyse",hedef=["Gece ikide sana","yazıp yazıp siliyorum."],seffaf=1,kx=440,ky=1600),
 yazi=dict(a=3.6,b=round(t+.35,2),adim=adim),
 itiraf=dict(a=21.1,b=26.3,yorum=[dict(ad="yorgunkaptan",m="ben de şu an aynısını yapıyorum",a=22.3,top=990,renk="#F2C6A0"),dict(ad="eskiplak",m="gönderme, sabah pişman oluyosun",a=23.7,top=1165,renk="#B9C6F2")]),
 curtain=dict(a=31.9,b=33.7,fadeTo=.55))
DUR=round(Ca+11.6,2);cfg=dict(zoom=None,dur=DUR,lock=None,seq=[[0,"logo.svg",False]],taps=[],caps=caps,phone=[],close=Ca,dim=[])
open(f"{D}/reel.html","w").write(f'<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><link rel="stylesheet" href="stil.css"></head><body><script>window.PERDE_ALT=1935;window.CFG={json.dumps(cfg,ensure_ascii=False)};const EX={json.dumps(ex,ensure_ascii=False)};</script><script src="fx.js"></script><script src="vid.js"></script><script src="motor.js"></script><script>ekle();sar();</script></body></html>')
json.dump(dict(dur=DUR,keys=keys,jingle=round(Ca+1.0,2),sfx=[["parilti",HA+.1,.7],["isilti",HA+3.2,.5],["mesaj",22.3,1],["mesaj",23.7,1],["perde",31.9,.7]],yagmur=[[0,26.6]]),open(f"{D}/ses.json","w"));print("süre",DUR)
