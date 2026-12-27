import sys;sys.path.insert(0,'/home/claude/is/ortak')
from orkestra import *
from zaman import *
rng=np.random.default_rng(2);o=Ork(BIT,4);n=o.nota;M=Mix(BIT)
def al(m,v=127):
  R=[r for r in INS['GM-StylePerc'] if no(r.get('key',r.get('lokey')))==m and int(r.get('hivel',127))>=v];x=yuk(O+'s/'+R[0]['path']);p=np.abs(x).max(1);x=x[max(0,int(np.argmax(p>p.max()*.08))-60):];return x/np.abs(x).max()
def hiz(x,q):k=int(len(x)/q);return np.stack([np.interp(np.arange(k)*q,np.arange(len(x)),x[:,c]) for c in(0,1)],1).astype(np.float32)
so=lambda x,d:x[:int(d*SR)]*np.exp(-np.arange(len(x[:int(d*SR)]))/SR/(d/4))[:,None].astype(np.float32)
bd=al(36);tah=al(76);g=lambda d:rng.standard_normal((int(d*SR),2)).astype(np.float32)
# vals: her bölümde daha yavaş, daha pes, daha ağır çalgı
MOT=[67,None,69,67,64,60,65,None,67,65,62,59,60,None,None];MIN=[67,None,68,67,63,60,65,None,67,65,62,59,60,None,None]
AK=[(48,64,67),(48,64,67),(43,62,65),(43,62,65),(48,64,67)];AKM=[(48,63,67),(48,63,67),(43,62,65),(43,62,65),(48,63,67)]
def vals(t0,t1,bpm,tr,cal,mel,mot,ak,v,eslik='ViolinEnsPizz',bas='CelloEnsPizz',glk=0):
  b=60/bpm;i=0;t=t0
  while t<t1-.12:
    k=60/(bpm*(1-.10*(t-t0)/(t1-t0)));m=mot[i%15]
    if m:n(cal,m+tr+mel,t,k*.8,v,.62)
    if m and glk:n('Glockenspiel',m+tr+24 if m+tr+24<108 else m+tr+12,t,.8,.4,glk,.2,.6)
    A=ak[min(4,i//3%5)]
    if i%3==0:n(bas,A[0]+tr,t,k,.6,.55,-.15)
    else:
      for p in A[1:]:n(eslik,p+tr if p+tr>=55 else p+tr+12,t,k*.6,.42,.24,.2)
    t+=k;i+=1
vals(.02,TH[0]-.05,176,5,'FluteStac',12,MOT,AK,.7,glk=.20)
vals(TH[0]+.55,TH[1]-.1,158,3,'ClarinetStac',0,MOT,AK,.65)
vals(TH[1]+.6,TH[2]-.1,138,0,'OboeStac',0,MOT,AK,.6,'ViolaEnsPizz')
vals(TH[2]+.65,TH[3]-.1,116,-3,'BassoonStac',-12,MIN,AKM,.7,'ViolaEnsPizz','ContrabassPizz')
for j,(p,d) in enumerate(((43,.62),(44,.62),(43,.66),(39,.72),(36,.9))):
  if TH[3]+.75+sum((.62,.62,.66,.72)[:j])<16.0:n('TubaStac',p,TH[3]+.75+sum((.62,.62,.66,.72)[:j]),d*.7,.6,.65)
# küt
def cinla(f0,d,sd):
  r=np.random.default_rng(sd);t=np.arange(int(d*SR))/SR;y=sum(a*np.sin(2*np.pi*f0*q*t+r.random()*6)*np.exp(-t*(3.2+q*1.1)) for q,a in((1,1),(1.52,.7),(2.31,.8),(3.47,.55),(4.9,.4),(6.7,.28),(9.1,.18)));y*=np.minimum(1,t/.0015);return st(y/np.abs(y).max())
for k,(h,f0) in enumerate(zip(TH[:4],(118,104,92,78))):
  M.add(so(hiz(bd,.62-.05*k),1.1),h,1.15+.05*k);M.add(cinla(f0,1.3,k),h,.42);n('Timpani',45-3*k if 45-3*k>=36 else 36,h,1.3,.9,.7);M.add(bant(so(g(.25),.25),200,2600),h,.22)
def surt(d,gg,a=260,b=2300):
  x=bant(g(d),a,b);t=np.arange(len(x))/SR;m=.55+.45*np.sin(2*np.pi*(31+9*np.sin(t*9))*t);return x*(m*np.minimum(1,t/.03)*np.minimum(1,(d-t)/.02))[:,None].astype(np.float32)*gg
M.add(surt(.30,.34),1.44,1);M.add(so(hiz(bd,.9),.4),1.73,.42)
for h in TH[:4]:M.add(surt(.16,.30),h-.5 if h>4 else 3.55,1)
# hava kaçıyor
for (a,b),q in zip(GEC[:5],(.05,.075,.085,.09,.07)):
  d=b-a+.3;x=bant(g(d),3200,9500);t=np.arange(len(x))/SR;M.add(x*(np.sin(np.pi*np.clip(t/d,0,1))**.7)[:,None].astype(np.float32),a,q)
# nokta: tık
M.add(so(hiz(tah,1.25),.2),TH[4],.95);M.add(cinla(620,.9,9),TH[4],.30);M.add(so(hiz(tah,1.4),.12),TH[4]+.20,.28);M.add(so(hiz(tah,1.5),.1),TH[4]+.32,.13)
# son nefes
d=1.35;t=np.arange(int(d*SR))/SR;fr=np.interp(t,[0,.5,1.1,d],[46,38,24,13]);ph=np.cumsum(fr)/SR;dal=np.maximum(0,1-(ph%1)/.45)**1.4;x=bant(g(d),180,2600)[:len(t)]*dal[:,None].astype(np.float32);x+=st(.35*np.sin(2*np.pi*np.cumsum(fr*4)/SR)*dal);x=x*np.interp(t,[0,.04,.9,d],[0,1,.8,0])[:,None].astype(np.float32);x/=np.abs(x).max();M.add(x,GEC[5][0],1.05);hs=bant(g(d),3000,9000);M.add(hs*np.interp(np.arange(len(hs))/SR,[0,.05,d],[0,1,0])[:,None].astype(np.float32),GEC[5][0],.16)
# alarm
for r in range(3):
  for q in range(4):
    a0=AL+r*.62+q*.105
    if a0<KR-.1:
      t=np.arange(int(.07*SR))/SR;y=np.sign(np.sin(2*np.pi*2050*t))*.5+np.sin(2*np.pi*2050*t);y=bant(st(y*np.minimum(1,t/.002)*np.minimum(1,(.07-t)/.004)),900,6500);M.add(y,a0,.20)
# kapanış
for j,p in enumerate((48,55,60,64,67)):n('Harp',p,KR+.35+j*.07,2.2,.45,.38,(p-58)/40,.8,.6)
for p in(53,57,60,65):n('ViolaEnsSusVib' if p>50 else 'CelloEnsSusVib',p,KR+1.55,1.2,.4,.24,0,.7,.4)
mu=o.cikar(.34,.45);p=np.sqrt(np.convolve((mu**2).mean(1),np.ones(9600)/9600,'same')).max();duck=np.ones(M.N)
for h in TH[:4]:duck*=np.interp(M.t,[h-.04,h,h+.35,h+.7],[1,.25,.35,1])
M.m+=mu/p*.17*duck[:,None].astype(np.float32)
M.add(load(JNG),J,.95);M.yaz('ses.wav')
