import sys;sys.path.insert(0,'/home/claude/is/ortak')
from orkestra import *
from zaman import *
import re as _re
src=open('kur.py').read();src=src[:src.index('def hal(L,t)')];g={};exec(src,g);TIK=np.array(sorted(x for x in g['TIK'] if x>0));print('yaprak',len(TIK))
M=Mix(BIT);rng=np.random.default_rng(3)
# gerçek tuş kaydından tek tek "tak" örnekleri
ty=load(U+'Downloads/Ses efektleri/Slow Typing.mp3');e=np.abs(ty).max(1);e=np.convolve(e,np.ones(96)/96,'same');pk,_=sg.find_peaks(e,height=e.max()*.25,distance=int(.09*SR));P=[]
for i in pk:
  x=ty[max(0,i-int(.004*SR)):i+int(.05*SR)].copy();x*=np.exp(-np.arange(len(x))/SR/.014)[:,None];x[:96]*=np.linspace(0,1,96)[:,None];x=bant(x,350,9000);x/=np.abs(x).max()+1e-9;P.append(x)
print('örnek',len(P));O_=[1.0,1.12,.9,1.25,.8];Q=[]
for x in P[:24]:
  for o in O_:n=int(len(x)/o);Q.append(np.stack([np.interp(np.arange(n)*o,np.arange(len(x)),x[:,c]) for c in(0,1)],1).astype(np.float32))
kl=np.zeros((M.N+SR*2,2),np.float32);yog=np.histogram(TIK,bins=int(BIT*20),range=(0,BIT))[0];yo=np.convolve(yog,np.ones(3)/3,'same')
for t in TIK:
  if t>BIT-.2:continue
  x=Q[rng.integers(len(Q))];p=rng.uniform(-.5,.5);gn=rng.uniform(.4,1)/max(1,yo[min(len(yo)-1,int(t*20))])**.42;i=int((t+rng.normal(0,.006))*SR);i=max(0,i);kl[i:i+len(x)]+=x*gn*np.array([1-max(0,p),1+min(0,p)],np.float32)
L=int(1.9*SR);tt=np.arange(L)/SR;ir=rng.standard_normal((L,2))*np.exp(-tt/.42)[:,None];ir=sg.sosfilt(sg.butter(2,[250,4200],'band',fs=SR,output='sos'),ir,axis=0);ir[:int(.03*SR)]=0;ir/=np.sqrt((ir**2).sum(0))
w=kl+np.stack([sg.fftconvolve(kl[:,c],ir[:,c])[:len(kl)] for c in(0,1)],1)*.5;w=w[:M.N].astype(np.float32);r=np.sqrt(np.convolve((w**2).mean(1),np.ones(2400)/2400,'same')).max();M.m+=w/r*.13*np.interp(M.t,[0,J,J+.5],[1,1,.8])[:,None].astype(np.float32)
# gar gongu
o=Ork(BIT)
for t0,v in((1.0,.45),(CAG-.55,.75)):
  for j,m in enumerate((79,76,72)):
    o.nota('Glockenspiel',m,t0+j*.34,2.2,v,.5,0,1.2,.6);o.nota('Harp',m-12,t0+j*.34,2,v,.45,0,1.0,.5)
gs=o.cikar(.6,.8);M.m+=gs/np.abs(gs).max()*.30
mu=load(U+'Müzikler/Moon Vision - Chris Haugen.mp3',0,BIT+2);mu=mu/np.sqrt(sg.lfilter([1/48000],[1,-(1-1/48000)],(mu**2).mean(1)))[:,None]*.6+mu*.4/np.sqrt((mu**2).mean());mu=np.clip(mu,-4,4).astype(np.float32)
M.muzik(mu,.072,[(0,.2),(1.5,.9),(SA,1),(SEL[-1],1.25),(SIL,1.2),(SIL+.5,.25),(CAG+.6,.5),(ONA,.9),(J-.6,.8),(J+.3,0),(99,0)])
wh=load(U+'Downloads/Ses efektleri/Soft_airy_whoosh_tra_#1-1796416568314.mp3');M.add(wh,ONA-.4,.25)
M.add(load(JNG),J,.95);M.yaz('ses.wav')
