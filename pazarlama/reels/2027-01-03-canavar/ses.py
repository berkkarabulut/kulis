import sys,os;os.chdir('/home/claude/is/canavar');sys.path[:0]=['/home/claude/is/ortak','/home/claude/kulis/pazarlama/reels/2027-01-03-canavar']
from orkestra import *
JP=JNG
from zaman import *
MZ='/mnt/user-data/uploads/Müzikler/';EF='/mnt/user-data/uploads/Ses efektleri/';r=np.random.default_rng(3);M=Mix(BIT);T=lambda d:np.arange(int(d*SR))/SR
def par(p,a,t,rms,env,f=None):
  x=load(p,a,BIT-t+.2);x=x/np.sqrt((x[:SR*12]**2).mean())*rms
  if f:x=bant(x,*f)
  x=x[:int((BIT-t)*SR)];M.add(x*np.interp(t+np.arange(len(x))/SR,[q for q,_ in env],[q for _,q in env])[:,None].astype(np.float32),t)
par(EF+'Crickets with Distant Traffic.mp3',2,0,.022,[(0,1),(28.5,.9),(30.5,0),(BIT,0)])
# ikisi yatakta: Mirror Mirror
par(MZ+'Mirror Mirror - Anno Domini Beats.mp3',26.0,23.3,.050,[(23.3,0),(23.5,1),(27.9,1),(28.3,1.15),(31.0,1),(33.8,.8),(33.98,0),(BIT,0)])
o=Ork(BIT,9)
# korku havası: yaylı titreme, sonra laf gelince bozulur
for a,z,ns in((.1,2.7,(50,56,62)),(4.3,4.9,(50,56))):
  for n in ns:o.nota('ViolaEnsTrem',n,a,z-a,.45,.22,0,.5,.12)
for i in range(6):o.nota('ContrabassPizz',38,.4+i*.38,.3,.55,.4,0,.4)
for i,m in enumerate((38,41,44,45,47,50,51,53)):o.nota('BassoonStac',m,8.7+i*.15,.13,.6,.6,-.1,.35)   # sürünerek çıkış
# sinsi ama şirin pizzicato
def pz(a,z):
  t=a;i=0
  while t<z:
    q=(45,52,57,52,43,50,55,50)[i%8];o.nota('CelloEnsPizz',q,t,.4,.5,.34,-.1,.3)
    if i%4==2:[o.nota('ViolaEnsPizz',n,t+.2,.25,.4,.18,.2,.3) for n in((60,64) if i%8<4 else (59,62))]
    t+=.4;i+=1
pz(10.2,20.3)
MEL=dict(c1=[38,37],y1=[72,71,72],c2=[45,47,48,50,53],y2=[72,69,67],c3=[48,48,47,45,47,48,45,43],c4=[50,48,47,45,43,42,40],c5=[45,47,48,50,52,55],y3=[69,69,71,72,71,69,67,65,64],c6=[48,47,45,43],c7=[50,55,53,52,50,52,55],y4=[79,79,84],c8=[48,50,52,50,48,47,45])
for a,b,k,q,h in SZ:
  for i,m in enumerate(MEL[q]):
    t=a+.05+i*.15
    if k=='c':o.nota('BassoonStac',m,t,.14 if q!='c1' else .55,.72,1.0,-.25,.3,.05)
    else:o.nota('ClarinetStac',m,t,.12,.6 if q!='y4' else .9,.62,.35,.25,.05)
for i in range(8):u=np.interp(i,[0,2,7],[52,57,40]);o.nota('BassoonStac',int(u),14.55+i*.10,.12,.5,.5,-.2,.3)   # esneme
for i,m in enumerate((60,64,67,72)):o.nota('ViolinEnsPizz',m,22.4+i*.08,.3,.6,.4)
x=o.cikar(.28,.45);M.m+=x[:M.N]*.58
def hrr(t0,d,g):
  t=T(d);f=46+6*np.sin(t*9);y=np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*.5+r.standard_normal(len(t))*.5;y=bant(y,60,700)*(.6+.4*np.sin(2*np.pi*23*t))*np.sin(np.pi*t/d)**.6;M.add(st(y*g),t0)
hrr(.9,1.4,.16)
def tok(f,d,g,n=.6):t=T(d);return st((np.sin(2*np.pi*(f*t+f*.35*np.exp(-t*30)/30))*np.exp(-t*(3.4/d))+n*bant(r.standard_normal(len(t)),120,1800)*np.exp(-t*30))*g)
for i in range(3):M.add(tok(120,.18,.16),8.75+(i+1)*.4)
M.add(tok(70,.45,.38,.9),23.3)
for i in range(5):t=T(.12);M.add(st(np.sin(2*np.pi*(1250+300*r.random())*t)*np.exp(-t*30)*np.sin(np.pi*t/.12)*.035),23.36+i*.11)   # yatak yayı
def bip(t0):
  for k in range(3):u=T(.09);M.add(st(np.sign(np.sin(2*np.pi*1960*u))*.10*np.clip((.09-u)/.02,0,1)),t0+k*.14)
for a,_ in SA[1:4]:M.add(tok(900,.05,.12,1),a)
for k in range(2):bip(34.0+k*.62)
def kaydir(t0):u=T(.10);M.add(st(bant(r.standard_normal(len(u)),1500,6000)*np.sin(np.pi*u/.1)*.022),t0)
for t in np.arange(.5,33.5,1.15):kaydir(t+r.uniform(0,.4)) if r.random()<.7 else None
M.yaz('muz.wav',-15);d=int(JNG*1000)
subprocess.run(['ffmpeg','-v','error','-y','-i','muz.wav','-i',JP,'-filter_complex',f'[1:a]aresample=48000,adelay={d}|{d},volume=0.95[j];[0:a][j]amix=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=16[a]','-map','[a]','-ar','48000','ses.wav'],check=True)
