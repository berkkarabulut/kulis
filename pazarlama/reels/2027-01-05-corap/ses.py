import sys,os;os.chdir('/home/claude/is/corap');sys.path[:0]=['/home/claude/is/ortak','/home/claude/kulis/pazarlama/reels/2027-01-05-corap']
from orkestra import *
JP=JNG
from zaman import *
r=np.random.default_rng(8);M=Mix(BIT);T=lambda d:np.arange(int(d*SR))/SR;o=Ork(BIT,8)
AKR=dict(Dm=(50,57,62,65),Gm=(43,55,58,62),A=(45,57,61,64),Bb=(46,58,62,65),F=(41,57,60,65),C=(48,55,60,64),D=(50,57,62,66),G=(43,55,59,62),Em=(52,55,59,64))
def arp(a,dizi,g=1.,b=.30,tr=.10):
  t=a
  for ad in dizi:
    A=AKR[ad];o.nota('CelloEnsPizz',A[0],t,.8,.6,.45*g,-.1,.45)
    for i,k in enumerate((1,2,3,2,1,2)):o.nota('Harp',A[k],t+i*b,.9,.45,.40*g,.15,.5)
    [o.nota('ViolinEnsTrem' if n>60 else 'ViolaEnsTrem',n+(12 if n<58 else 0),t,6*b+.1,.35,tr*g,-.2,.55,.3) for n in A[1:]]
    t+=6*b
  return t
def ez(L,ins,g):[o.nota(ins,m,t,d,.55,g,.1,.5,.2) for t,m,d in L]
arp(0,['Dm','Gm','A','Dm'],.9)                                      # bekleyiş
ez([(.3,69,.8),(1.2,74,.6),(1.8,77,.5),(2.4,76,.5),(2.9,74,.7),(3.7,73,.5),(4.3,76,.6),(5.0,74,1.2)],'FluteStac',.32)
for t,ns in((9.0,(38,50,62,68,74)),(9.35,(39,51,63,69,75)),(9.7,(40,52,64,70,76)),(15.75,(41,53,65,71,77)),(17.45,(36,48,60,66,72))):  # yakın plan vuruşları
  for n in ns:o.nota('CelloEnsSpic' if n<60 else 'ViolinEnsSpic',n,t,.45,1.,.62,0,.55,.3)
  o.nota('Timpani',38,t,.8,.95,.75,0,.5)
for n in(64,70,76):o.nota('ViolinEnsTrem',n,9.95,.6,.6,.18,0,.5,.3)
for n in(65,71,77):o.nota('ViolinEnsTrem',n,15.9,1.5,.7,.20,0,.5,.3)
arp(10.5,['Gm','A'],.65,.29);
for i,n in enumerate((57,56,57)):o.nota('ContrabassPizz',n-12,14.0+i*.42,.4,.6,.5,0,.3)
arp(19.2,['Bb','Gm'],.6,.25)
arp(22.4,['G','Em','C','D','G'],.85,.27,.07)                         # yeni tanışma, majör
ez([(23.2,71,.4),(24.0,74,.6),(24.9,79,.5),(25.6,78,.4),(26.2,76,.7),(27.2,74,.4),(27.7,76,.4),(28.2,78,.4),(28.8,79,1.0)],'FluteStac',.30)
[o.nota('Glockenspiel',m,28.8+i*.14,.8,.4,.22,.2,.6) for i,m in enumerate((79,83,86,91))]
SM=dict(t=('BassoonStac',[52,50,47,50,48,47,45,43]),a=('ViolinEnsPizz',[76,79,81,79,76,74]),k=('CelloEnsPizz',[50,53,55,53,52,50]),p=('ClarinetStac',[74,67]),g=('ClarinetStac',[60,62,64,62,59]))
for a,z,q,m,h in SZ:
  ins,N=SM[q];N=[81,88,86] if m[0][0:4] in('KEMA','KARD') else N
  for i in range(h):o.nota(ins,N[i%len(N)],a+.05+i*.15,.14,.75,1.05,0,.3)
x=o.cikar(.3,.45);M.m+=x[:M.N]*.60
# makara gıcırtısı
def makara(a,b,g):
  t=a
  while t<b:
    u=T(.16);f=1250+260*np.sin(np.pi*u/.16)+r.uniform(-60,60);M.add(st(np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*u/.16)**1.5*g*(1+.4*np.sin(2*np.pi*70*u))),t);t+=.235
makara(GEL[0]-.1,GEL[1],.032);makara(GIT[0]+.2,GIT[1],.028);makara(GRI[0],GRI[1],.020)
u=T(.14);[M.add(st((np.sin(2*np.pi*620*u)+.5*np.sin(2*np.pi*1240*u))*np.exp(-u*42)*.13),t) for t in(GEL[1],GRI[1])]
for t in(9.0,9.35,9.7,15.75,17.45):u=T(.4);M.add(st(bant(r.standard_normal(len(u)),900,6000)*np.exp(-u*13)*.12),t)
n=int(BIT*SR);tt=np.arange(n)/SR;w=bant(r.standard_normal((n,2)).astype(np.float32),150,800)*(.006*(.6+.4*np.sin(2*np.pi*.23*tt))*np.interp(tt,[0,.4,J,J+2],[0,1,1,0]))[:,None];M.m[:n]+=w[:M.N]
M.yaz('muz.wav',-15);d=int(JNG*1000)
subprocess.run(['ffmpeg','-v','error','-y','-i','muz.wav','-i',JP,'-filter_complex',f'[1:a]aresample=48000,adelay={d}|{d},volume=0.95[j];[0:a][j]amix=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=16[a]','-map','[a]','-ar','48000','ses.wav'],check=True)
