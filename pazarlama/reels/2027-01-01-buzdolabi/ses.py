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
piz(0,2.9,[C_,F_],1.0)
[o.nota('Glockenspiel',m,1.55+i*.09,.7,.4,.20,.2,.6) for i,m in enumerate((84,88,91))]
for m in(67,66,65,64):o.nota('BassoonStac',m-12,3.7+(67-m)*.22,.2,.6,.42,0,.4)     # yüzler düşer
piz(5.1,8.2,[Cm,Gk],.62)
piz(8.5,10.0,[C_,F_],1.0)
for n in(59,65,68,74):o.nota('ViolinEnsTrem' if n>60 else 'ViolaEnsTrem',n,10.1,2.0,.45,.15,0,.55,.15)  # nefes tutma
for i in range(6):o.nota('ContrabassPizz',36,10.3+i*.3,.2,.5,.34,0,.3)
piz(12.8,14.6,[Cm,Ab],.62)
for i in range(4):o.nota('ContrabassPizz',(43,42,41,40)[i],15.95+i*.5,.3,.55,.42,0,.35)
for n in(55,62,65,71):o.nota('ViolinEnsTrem' if n>60 else 'ViolaEnsTrem',n,17.3,1.1,.55,.17,0,.55,.1)
piz(19.25,20.9,[F_,C_],.95)
for t in(21.05,22.9):[o.nota('CelloEnsSpic' if n<60 else 'ViolinEnsSpic',n,t,.3,1.,.50,0,.5,.25) for n in(36,48,51,60,66,72)]
piz(21.5,22.8,[Cm],.75)
for i,n in enumerate((36,37,36,37,36)):o.nota('ContrabassPizz',n,23.75+i*.33,.3,.6,.50,0,.35)
for n in(48,54,60,63):o.nota('ViolaEnsTrem',n,23.7,1.8,.5,.14,0,.55,.2)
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
# zil
for d,f in((0,659.3),(.55,523.3)):u=T(1.6);M.add(st(sum(np.sin(2*np.pi*f*k*u)*a*np.exp(-u*(2.6+k*.7)) for k,a in((1,.20),(2,.07),(3.01,.035)))),ZIL+d)
# kutu: sürtünme ve oturma
u=T(.55);M.add(st(bant(r.standard_normal(len(u)),700,4200)*np.sin(np.pi*u/.55)*.13),GIR[0]);u=T(.3);M.add(st((np.sin(2*np.pi*105*u)*.45+bant(r.standard_normal(len(u)),300,1500)*.35)*np.exp(-u*20)),18.75)
# motor uğultusu
n=int(BIT*SR);tt=np.arange(n)/SR;k=np.interp(tt,[0,.2,J,J+1.2],[1,1,1,0]);M.m[:n]+=st((np.sin(2*np.pi*100*tt)*.010+np.sin(2*np.pi*50*tt)*.012+bant(r.standard_normal(n),80,420)*.010)*k)
M.yaz('muz.wav',-15);d=int(JNG*1000);ss_=round(BIT-JNG,2)
subprocess.run(['ffmpeg','-v','error','-y','-i','muz.wav','-i',JP,'-filter_complex',f'[1:a]aresample=48000,atrim=0:{ss_},afade=t=out:st={ss_-.5:.2f}:d=0.5,adelay={d}|{d},volume=0.95[j];[0:a][j]amix=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=16[a]','-map','[a]','-ar','48000','ses.wav'],check=True)
