import sys,os;os.chdir('/home/claude/is/dolap');sys.path[:0]=['/home/claude/is/ortak','/home/claude/kulis/pazarlama/reels/2027-01-01-buzdolabi']
from orkestra import *
JP=JNG
from zaman import *
r=np.random.default_rng(3);M=Mix(BIT);T=lambda d:np.arange(int(d*SR))/SR;o=Ork(BIT,4);B=.25
def piz(a,b,akor,g=1.,sus=()):
  """sinsi pizzicato: bas-akor-bas-akor"""
  t=a;i=0
  while t<b-.05:
    K=akor[(i//8)%len(akor)]
    if i%4==0:o.nota('ContrabassPizz',K[0]-12 if K[0]>40 else K[0],t,.35,.7,.60*g,-.1,.3);o.nota('CelloEnsPizz',K[0],t,.35,.6,.40*g,-.1,.35)
    elif i%4==2:[o.nota('ViolaEnsPizz',n,t,.2,.5,.26*g,.15,.4) for n in K[1:]]
    if i%8 in(3,7):o.nota('ViolinEnsPizz',K[-1]+12,t,.2,.45,.20*g,.25,.45)
    t+=B;i+=1
C_=(48,60,64,67);F_=(41,60,65,69);G_=(43,59,62,67);Cm=(48,60,63,67);Ab=(44,60,63,68);Gk=(43,59,65,68)
piz(0,4.9,[C_,F_,G_,C_],.95)
[o.nota('Glockenspiel',m,2.9+i*.10,.7,.4,.18,.2,.6) for i,m in enumerate((84,88,91))]
for i,m in enumerate((55,54,53,52,48)):o.nota('BassoonStac',m,6.6+i*.24,.22,.6,.40,0,.4)     # hayal kırıklığı
piz(8.4,13.2,[Cm,Gk,Cm,Ab,Cm],.55)
for i,n in enumerate((48,50,51,53,55,56,58,59)):o.nota('CelloEnsPizz',n,13.35+i*.16,.2,.55,.50,0,.35)   # paytak adımlar
piz(15.5,17.6,[C_,F_],1.0)
for n in(59,65,68,74):o.nota('ViolinEnsTrem' if n>60 else 'ViolaEnsTrem',n,17.6,2.1,.45,.15,0,.55,.15)
for i in range(6):o.nota('ContrabassPizz',36,17.7+i*.33,.2,.5,.34,0,.3)
for i,m in enumerate((55,54,53,52,48)):o.nota('BassoonStac',m,21.5+i*.22,.22,.6,.36,0,.4)
piz(23.1,25.6,[Cm,Ab],.58)
for i in range(4):o.nota('ContrabassPizz',(43,42,41,40)[i],26.75+i*.55,.3,.55,.42,0,.35)
for n in(55,62,65,71):o.nota('ViolinEnsTrem' if n>60 else 'ViolaEnsTrem',n,28.6,1.5,.55,.17,0,.55,.1)
piz(30.9,33.3,[F_,C_],.95)
for t in(33.45,35.75):[o.nota('CelloEnsSpic' if n<60 else 'ViolinEnsSpic',n,t,.3,1.,.50,0,.5,.25) for n in(36,48,51,60,66,72)]
piz(33.9,35.7,[Cm],.7)
for i,n in enumerate((36,37,36,37,36,37)):o.nota('ContrabassPizz',n,36.7+i*.42,.3,.6,.50,0,.35)
for n in(48,54,60,63):o.nota('ViolaEnsTrem',n,36.6,2.8,.5,.14,0,.55,.2)
SM=dict(l=('ClarinetStac',[62,65,64,60,62],1.),t=('BassoonStac',[48,52,50,47,45,43,41],1.15),y=('FluteStac',[81,84,86,83,81,79],.9),p=('ClarinetStac',[74,77,79,76,79,81],.95),i=('BassoonStac',[36,38,36,35,34,33,31],1.3))
for a,b,q,m,h in SZ:
  ins,N,g=SM[q]
  for i in range(h):o.nota(ins,N[i%len(N)]+(5 if '?' in m[-1] and i==h-1 else 0),max(.03,a)+.05+i*.16,.14,.8,1.1*g,dict(l=-.3,y=.3).get(q,0),.25)
x=o.cikar(.3,.42);M.m+=x[:M.N]*.62
# kapı: kapanış tok, açılış vantuz sesi
def kapat(t):
  u=T(.5);M.add(st(np.sin(2*np.pi*(62+50*np.exp(-u*40))*u)*np.exp(-u*11)*.60),t);M.add(st(bant(r.standard_normal(len(u)),200,1800)*np.exp(-u*30)*.35),t)
  v=T(.9);M.add(st(sum(np.sin(2*np.pi*f*v)*np.exp(-v*9)*a for f,a in((2310,.030),(3170,.022),(4020,.014)))),t+.02)   # kavanozlar tıngırdar
def ac(t):
  u=T(.22);M.add(st(bant(r.standard_normal(len(u)),500,3500)*np.sin(np.pi*u/.22)**2*.22),t-.12);u=T(.12);M.add(st(np.sin(2*np.pi*(150+500*u)*u*2)*np.exp(-u*30)*.30),t);M.add(st(bant(r.standard_normal(len(u)),2500,7000)*np.exp(-u*130)*.20),t+.10)
for a,b in ISIK:kapat(a+.22);b<60 and ac(b)
# terlik sesi
for i in range(4):u=T(.13);M.add(st(bant(r.standard_normal(len(u)),250,2200)*np.sin(np.pi*u/.13)**2*.16),13.45+i*.31)
# zil
for d,f in((0,659.3),(.55,523.3)):u=T(1.6);M.add(st(sum(np.sin(2*np.pi*f*k*u)*a*np.exp(-u*(2.6+k*.7)) for k,a in((1,.20),(2,.07),(3.01,.035)))),ZIL+d)
# kutu: sürtünme ve oturma
u=T(.55);M.add(st(bant(r.standard_normal(len(u)),700,4200)*np.sin(np.pi*u/.55)*.13),GIR[0]);u=T(.3);M.add(st((np.sin(2*np.pi*105*u)*.45+bant(r.standard_normal(len(u)),300,1500)*.35)*np.exp(-u*20)),30.25)
# motor uğultusu
n=int(BIT*SR);tt=np.arange(n)/SR;k=np.interp(tt,[0,.2,J,J+1.2],[1,1,1,0]);M.m[:n]+=st((np.sin(2*np.pi*100*tt)*.010+np.sin(2*np.pi*50*tt)*.012+bant(r.standard_normal(n),80,420)*.010)*k)
M.yaz('muz.wav',-15);d=int(JNG*1000);ss_=round(BIT-JNG,2)
subprocess.run(['ffmpeg','-v','error','-y','-i','muz.wav','-i',JP,'-filter_complex',f'[1:a]aresample=48000,atrim=0:{ss_},afade=t=out:st={ss_-.5:.2f}:d=0.5,adelay={d}|{d},volume=0.95[j];[0:a][j]amix=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=16[a]','-map','[a]','-ar','48000','ses.wav'],check=True)
