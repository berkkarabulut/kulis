import sys,os;os.chdir('/home/claude/is/stt');sys.path[:0]=['/home/claude/is/ortak','/home/claude/kulis/pazarlama/reels/2027-01-01-son-kullanma']
from orkestra import *
from zaman import *
b=.55;o=Ork(30);r=np.random.default_rng(7);T0=1.0
def pz(ins,m,t,v=.6,g=.5,pan=0,d=.4):o.nota(ins,no(m),t,d,v,g,pan)
# market müziği: kendi bossa novamız, Fa majör; 2 ölçü = 1 durak
AK=[('f2','c3',('a3','c4','e4')),('d2','a2',('a3','c4','f4')),('g2','d3',('bb3','d4','f4')),('c2','g2',('bb3','e4','g4'))]
ME=[[(0,'c5',1.4),(1.5,'a4',.4),(2,'c5',.9),(3,'e5',.4),(3.5,'d5',.5)],[(.5,'c5',.4),(1,'a4',.9),(2,'f4',.9),(3,'g4',.4),(3.5,'a4',.5)],
[(0,'bb4',1.4),(1.5,'d5',.4),(2,'f5',.9),(3,'e5',.4),(3.5,'d5',.5)],[(.5,'c5',.4),(1,'bb4',.4),(1.5,'g4',.4),(2,'e4',.9),(3,'g4',.4),(3.5,'bb4',.5)]]
for i in range(10):
  t=T0+i*4*b;k,q,A=AK[i%4]
  for a,n in((0,k),(1.5,q),(2,q),(3.5,k)):pz('ContrabassPizz',n,t+a*b,.62,.50,-.1)
  for a in(.5,1.5,2.5,3) if i%2 else (0,1,2.5,3.5):
    for n in A:pz('ViolaEnsPizz',n,t+a*b,.42,.17,.25,.25)
  for a,n,l in ME[i%4]:
    o.nota('ClarinetStac',no(n),t+a*b,.24,.5,.30,.1)
    if i>=2:o.nota('FluteStac',no(n)+12,t+a*b,.22,.45,.12,-.25)
    if i%2:pz('Glockenspiel',no(n)+12,t+a*b,.3,.07,.35)
  if i%4==3:
    for j,n in enumerate(('c4','e4','g4','bb4','c5','e5')):o.nota('Harp',no(n),t+3*b+j*.06,.8,.4,.14)
x=o.cikar(.28,.4)
# kaset gibi bozulma: BOZ'dan sonra hız 1 -> 0
N_=int(SURE*SR);tt=np.arange(N_)/SR;hiz=np.where(tt<BOZ,1,np.clip(1-(tt-BOZ)/1.55,0,1)**1.15);hiz=hiz*(1+np.where(tt>BOZ,.05*np.sin(2*np.pi*5.5*tt),0));p=np.cumsum(hiz)/SR
y=np.stack([np.interp(p*SR,np.arange(len(x)),x[:,c]) for c in(0,1)],1).astype(np.float32);y*=np.clip((hiz-.03)/.2,0,1)[:,None]
# hoparlör tınısı: market tavanından gelir
y=y*.45+bant(y,260,5200)*.75
M=Mix(SURE);M.muzik(y,.10,[(0,1),(SURE,1)])
T=lambda d:np.arange(int(d*SR))/SR
def can(f,d=1.1):t=T(d);return st((np.sin(2*np.pi*f*t)+.35*np.sin(2*np.pi*2*f*t)*np.exp(-t*4)+.12*np.sin(2*np.pi*3*f*t)*np.exp(-t*7))*np.exp(-t*3.2)*np.clip(t/.006,0,1))
for i,f in enumerate((698.5,880,1046.5)):M.add(can(f),.05+i*.27,.085)
def surt(d,a,b_,g=1):# karton/teneke sürtünmesi
  t=T(d);x=bant(r.standard_normal(len(t)),a,b_);return st(x*np.sin(np.pi*np.clip(t/d,0,1))**.7*(.6+.4*np.sin(2*np.pi*17*t))*g)
def tok(f,d=.10,n=.8):t=T(d);return st((np.sin(2*np.pi*f*t)*.8+n*bant(r.standard_normal(len(t)),300,3500))*np.exp(-t/(d/5)))
def cinl(f,d=.5):t=T(d);return st(sum(np.sin(2*np.pi*f*k*t)*np.exp(-t*(7+3*k))/k for k in(1,2.76,5.4)))
for i,t in enumerate(DON):
  if i<4:M.add(surt(DS,500,3800),t,.030);M.add(tok(170),t+DS-.03,.22)
  if i==4:M.add(surt(DS,1400,7000),t,.022);M.add(cinl(420,.4),t+DS-.02,.12)
  if i==5:M.add(surt(DS,900,5000),t,.016);M.add(cinl(1250,.7),t+DS-.02,.05);M.add(tok(200),t+DS-.02,.12)
# araba tekerleği: yürüyünce
v=np.abs(np.gradient(np.array([kx(a) for a in np.arange(0,SURE,.02)]),.02));ve=np.interp(tt,np.arange(0,SURE,.02),v/ (v.max()+1e-9))
n=bant(r.standard_normal(N_).astype(np.float32),90,900);ph=np.cumsum(ve)/SR;tik_=(np.sin(2*np.pi*22*ph)>.965).astype(np.float32);tik_=bant(tik_*r.standard_normal(N_),600,3000)
M.m[:N_]+=st(n*ve*.030+tik_*ve*.10)[:M.N]
# buzdolabı uğultusu, müzik susunca ortaya çıkar
h=sum(np.sin(2*np.pi*50*k*tt)/k for k in(1,2,3,4))*.5+bant(r.standard_normal(N_),80,400)*.4;M.m+=st(h*np.interp(tt,[0,BOZ,BOZ+1.6,KAPAN,KAPAN+1.5,SURE],[.002,.002,.011,.009,0,0]))[:M.N]
# kavanoz ve kapanış: arp + yaylı, sıcak
o2=Ork(SURE,seed=3)
for i,n in enumerate(('f3','c4','a4','e5')):o2.nota('Harp',no(n),24.9+i*.28,2.4,.4,.30)
for i,n in enumerate(('d3','a3','f4','c5')):o2.nota('Harp',no(n),27.0+i*.28,2.4,.42,.30)
for n,g in(('bb2',.10),('f3',.12),('d4',.10),('a4',.07)):o2.nota('CelloEnsSpic' if False else 'ViolaEnsTrem',max(no(n),48),29.4,2.6,.28,g,0,rel=.5)
for i,n in enumerate(('bb2','f3','d4','a4','c5','f5')):o2.nota('Harp',no(n),29.5+i*.2,2.2,.45,.28)
M.muzik(o2.cikar(.5,.6),.045,[(0,1),(31.6,1),(33.0,0),(SURE,0)])
M.yaz('muz.wav',-15)
d=int(JNG_T*1000)
subprocess.run(['ffmpeg','-v','error','-y','-i','muz.wav','-i',JNG,'-filter_complex',f'[1:a]aresample=48000,adelay={d}|{d},volume=0.95[j];[0:a][j]amix=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=14[a]','-map','[a]','-ar','48000','ses.wav'],check=True)
