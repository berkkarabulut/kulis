import sys,os;os.chdir('/home/claude/is/fal');sys.path[:0]=['/home/claude/is/ortak','/home/claude/kulis/pazarlama/reels/2027-01-03-kahve-fali']
from orkestra import *
JP=JNG
from zaman import *
r=np.random.default_rng(3);N_=int(BIT*SR);tt=np.arange(N_)/SR;M=Mix(BIT);T=lambda d:np.arange(int(d*SR))/SR
# hicaz: re mib fa# sol la sib do. kanun gibi arp, ud gibi viyola pizzicato, altta kontrbas; düm-tek
b=.5;o=Ork(BIT,4);HZ=[62,63,66,67,69,70,72,74,75,78,79]
MEL=[(0,69),(.5,67),(1,66),(1.5,67),(2,69),(3,70),(3.5,69),(4,67),(4.5,66),(5,63),(5.5,66),(6,62),(7,62),(8,66),(8.5,67),(9,69),(9.5,72),(10,70),(10.5,69),(11,67),(12,69),(12.5,67),(13,66),(13.5,63),(14,62)]
def ud(m,t,v=.6,g=.42):o.nota('ViolaEnsPizz',m,t,.5,v,g,-.15,.4);o.nota('Harp',m,t+.004,.8,v*.8,.16,.2,.5)
def ritim(a,z,g=1):
  i=0;t=a
  while t<z-.05:
    p=i%8
    if p in(0,3,4):o.nota('ContrabassPizz',38 if p<4 else 43 if (i//8)%4==2 else 38,t,.4,.6,.42*g,0,.3)
    if p in(0,3,4):x=T(.22);M.add(st(np.sin(2*np.pi*(88*x+5*np.exp(-x*40)*.4))*np.exp(-x*17))*.16*g,t)
    if p in(1,2,5,6,7) and not(p==5):x=T(.07);M.add(st(bant(r.standard_normal(len(x)),1400,5200)*np.exp(-x*70))*.075*g*(1.2 if p in(2,6) else .7),t)
    t+=b/2*1.0;i+=1
def cal(a,z,kay=0,v=.6):
  t0=a
  while t0<z:
    for q,m in MEL:
      t=t0+q*b
      if t<z:ud(m+kay,t,v)
    t0+=16*b
cal(4.2,14.9);ritim(4.2,14.9)
for i,m in enumerate((74,75,78,79,81,82,84,86)):o.nota('Harp',m,12.4+i*.06,.9,.55,.26,.2,.5);o.nota('Glockenspiel',m+12,12.42+i*.06,.6,.3,.06,.3,.6)
for i,m in enumerate((62,61,60,59,58,57)):o.nota('BassoonStac',m-12,15.3+i*.42,.3,.5,.5,0,.4)   # salyangoz
for t,m in((18.2,62),(19.0,63),(19.7,66),(20.4,67)):o.nota('Timpani',38,t,.6,.6,.5,0,.5);[o.nota('ViolaEnsTrem',n,t,.62,.4,.16,0,.4) for n in(m,m-12+3)];ud(m+12,t,.7,.4)
for n in(50,57,62,66):o.nota('CelloEnsSpic',n,21.25,.4,.8,.42,0,.5);o.nota('Harp',n+12,21.25+.03*(n-50)/4,1.6,.5,.3,0,.6)
cal(24.3,27.2,-12,.5)
for i,m in enumerate((69,67,66,63,62)):ud(m,28.1+i*.42,.5,.36)
for i,m in enumerate((50,57,62,66,69,74)):o.nota('Harp',m,30.9+i*.2,2.4,.45,.30,0,.6)
# teyze: sıcak, kalın klarnet
SM=dict(t0=[62,63,66,67,66,63,62],t1=[62,66,67,66,62],t2=[62,66,67,69,67,66],t3=[67,66,67,69,66],t4=[69,72,74,78],t5=[66,65,63,62],t6=[69,67,66,63,62],t7=[62,62,63,62,60,58,57],t8=[66,66,67,66,63,62,57])
for a,z,q,n,h in SZ:
  for i,m in enumerate(SM[n]):o.nota('ClarinetStac',m-5,a+.05+i*.15,.13,.62,1.05,.35,.25,.05)
# lokumlar
for t,m in((3.0,88),(3.1,91),(12.75,91),(12.9,95),(21.6,79),(21.75,76)):o.nota('FluteStac',m,t,.10,.5,.34,-.5,.3)
x=o.cikar(.32,.5);M.m+=x[:M.N]*.58
def por(f,g,d=.5):t=T(d);return st((np.sin(2*np.pi*f*t)*np.exp(-t*14)+.6*np.sin(2*np.pi*f*2.71*t)*np.exp(-t*24)+.3*np.sin(2*np.pi*f*5.1*t)*np.exp(-t*40))*g)
M.add(por(1480,.05),.15);M.add(por(1240,.10),2.92);M.add(por(980,.13),3.66);M.add(por(1650,.06),3.72)
def fis(d,a,z,g):t=T(d);return st(bant(r.standard_normal(len(t)),a,z)*np.sin(np.pi*t/d)**1.4*g)
M.add(fis(.7,300,3000,.05),2.95)
for t0,k,s in SK:M.add(fis(s+.25,900,6500,.022),t0)     # telve hışırtısı
M.add(fis(1.6,700,5000,.022),LG-1)
M.yaz('muz.wav',-15);d=int(JNG*1000)
subprocess.run(['ffmpeg','-v','error','-y','-i','muz.wav','-i',JP,'-filter_complex',f'[1:a]aresample=48000,adelay={d}|{d},volume=0.95[j];[0:a][j]amix=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=16[a]','-map','[a]','-ar','48000','ses.wav'],check=True)
