import sys,os;os.chdir('/home/claude/is/buz');sys.path[:0]=['/home/claude/is/ortak','/home/claude/kulis/pazarlama/reels/2027-01-02-buzdagi']
from orkestra import *
JP=JNG
from zaman import *
MZ='/mnt/user-data/uploads/Müzikler/';EF='/mnt/user-data/uploads/Ses efektleri/';r=np.random.default_rng(3);N_=int(BIT*SR);tt=np.arange(N_)/SR
M=Mix(BIT);T=lambda d:np.arange(int(d*SR))/SR
def par(p,a,t,rms,env,f=None):
  x=load(p,a,BIT-t+.2);x=x/np.sqrt((x[:SR*12]**2).mean())*rms
  if f:x=bant(x,*f)
  x=x[:int((BIT-t)*SR)];M.add(x*np.interp(t+np.arange(len(x))/SR,[q for q,_ in env],[q for _,q in env])[:,None].astype(np.float32),t)
gs=MZ+'Simon Herody - Turn In The Sun.mp3';rs=MZ+'Red Shift - The Grey Room _ Density & Time.mp3'
B0=float(os.environ.get('B0','8'))
par(gs,B0,0,.060,[(0,1),(12.5,1),(12.75,0),(BIT,0)])
par(gs,B0+12.6,12.6,.050,[(12.6,1),(14.2,.35),(16.5,0),(BIT,0)],(60,420))      # suyun altından boğuk
par(gs,B0+28.4,28.4,.055,[(28.4,0),(28.6,1),(32.9,1),(33.15,0),(BIT,0)])
par(rs,60,13.0,.055,[(13,0),(15,.6),(20.2,.95),(20.6,.5),(27.8,.45),(28.3,0),(BIT,0)],(30,1800))
par(rs,151,33.3,.085,[(33.3,.2),(35.6,1),(36.3,.85),(36.8,.22),(39.6,.2),(41.0,0),(BIT,0)])
par(EF+'Calm_river_flowing_a_#1-1794854038832.mp3',0,0,.016,[(0,1),(12.4,1),(12.9,0),(28.2,0),(28.5,1),(33,1),(36.5,.8),(40.5,.4),(42,0),(BIT,0)])
par(EF+'Stormy_sea_waves_cra_#1-1794854127079.mp3',1,33.2,.055,[(33.2,.1),(34.2,1),(35.8,.9),(37.4,.25),(39.8,.15),(41,0),(BIT,0)])
bm=load(EF+'Deep_cinematic_boom__#1-1796416561697.mp3');bm/=np.abs(bm).max();M.add(bm*.42,AC-.15);M.add(bm*.55,35.7)
# konuşmalar: tekne klarnet, buz fagot/yaylı, balık flüt
o=Ork(BIT,9);MEL=dict(b1=[67,69,71,72,76],i1=[52],b2=[69,71,72,76],i2=[52,51,50],b3=[72,76,79,84],f1=[84,83,81,83,86],d1=[45,45,44,45,43,41,40,38],f2=[79,72],b4=[67,69,71,72,71,72,74,77],i3=[52,51,49],b5=[74,73,72,71,70,74])
for a,b,k,q in SZ:
  for i,m in enumerate(MEL[q]):
    t=a+.05+i*.15
    if k=='b':o.nota('ClarinetStac',m,t,.12,.62,.62,.3,.3,.05)
    elif k=='i':o.nota('BassoonStac',m,t,.16,.6,.72,-.3,.3,.06)
    elif k=='f':o.nota('FluteStac',m,t,.12,.6,.55,.3,.55,.05)
    else:o.nota('BassoonStac',m-12 if m>43 else m,t,.17,.9,1.0,0,.6,.08);o.nota('CelloEnsSpic',m,t,.2,.9,.6,0,.6,.1)
for i in range(10):o.nota('Timpani',38,33.3+i*.24,.4,.4+.05*i,.30+.05*i,0,.5)
for n in(38,41,45,50):o.nota('ViolaEnsTrem',max(48,n+12),33.3,3.1,.6,.22,0,.4,.3)
for n in(38,50,53,57):o.nota('CelloEnsSpic',n,35.75,.5,.95,.7,0,.6,.3)
x=o.cikar(.30,.5);M.m+=x[:M.N]*.60
def fis(d,a,b,g):t=T(d);return st(bant(r.standard_normal(len(t)),a,b)*np.sin(np.pi*t/d)**1.3*g)
M.add(fis(1.1,200,2600,.10),12.35);M.add(fis(.9,300,4200,.11),27.9)
def kab(t0,n,g):
  for i in range(n):
    f=r.uniform(380,1100);t=T(.09);M.add(st(np.sin(2*np.pi*(f*t+f*3.2*t*t))*np.exp(-t*34)*g),t0+r.uniform(0,1.1))
kab(12.8,16,.05);kab(14.5,6,.03);kab(20.5,8,.03);kab(23.4,6,.035);kab(28.0,12,.045)
def motor(a,b,g):  # pat pat tekne
  t=a
  while t<b:u=T(.05);M.add(st((np.sin(2*np.pi*95*u)+.5*bant(r.standard_normal(len(u)),200,1500))*np.exp(-u*60)*g),t);t+=.125
motor(0,.9,.10);motor(10,12.2,.09);motor(28.5,29.3,.08)
def duduk(t0,g):u=T(.55);M.add(st((np.sign(np.sin(2*np.pi*311*u))*.3+np.sin(2*np.pi*392*u)*.6)*np.clip(u/.03,0,1)*np.clip((.55-u)/.1,0,1)*g),t0)
duduk(10.05,.045)
M.yaz('muz.wav',-15);d=int(JNG*1000)
subprocess.run(['ffmpeg','-v','error','-y','-i','muz.wav','-i',JP,'-filter_complex',f'[1:a]aresample=48000,adelay={d}|{d},volume=0.95[j];[0:a][j]amix=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=16[a]','-map','[a]','-ar','48000','ses.wav'],check=True)
