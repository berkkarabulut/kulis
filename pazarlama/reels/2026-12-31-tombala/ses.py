import sys;sys.path.insert(0,'/home/claude/is/ortak')
from orkestra import *
from zaman import *
M=Mix(BIT);mu=load(U+'Müzikler/Yılbaşı (Kulis FM)/MC Holiday - Blue Deer Studio.mp3',0,BIT+3)
e=np.abs(mu).max(1);b=int(np.argmax(e>e.max()*.1));mu=mu[b:];M.muzik(mu,.088,[(0,.95),(C1[0],1),(T[8]-.05,1),(T[8]+.15,.28),(FD[8]-.05,.28),(FD[8]+.35,1.25),(J-.4,1.1),(J+.35,0),(99,0)])
def al(ins,m):R=[r for r in INS[ins] if no(r.get('key',r.get('lokey')))==m];x=yuk(O+'s/'+R[len(R)//2]['path']);p=np.abs(x).max(1);x=x[max(0,int(np.argmax(p>p.max()*.08))-60):];return x/np.abs(x).max()
adl=[r['path'].split('/')[-1] for r in INS['GM-StylePerc'] if any(k in r['path'].lower() for k in('wood','block','clav','stick'))];print(sorted(set(adl))[:12])
def hiz(x,o):n=int(len(x)/o);return np.stack([np.interp(np.arange(n)*o,np.arange(len(x)),x[:,c]) for c in(0,1)],1).astype(np.float32)
wb=al('GM-StylePerc',76);so=lambda x,d:x[:int(d*SR)]*np.exp(-np.arange(len(x[:int(d*SR)]))/SR/(d/4))[:,None].astype(np.float32)
rng=np.random.default_rng(2)
for i,t in enumerate(T):
  for k,a in enumerate((.02,.13,.23,.32,.42)):M.add(so(hiz(wb,.55+.05*rng.random()+.04*k),.25),t+a,(.16+.10*(k==4)))   # yuvarlanıp duran tahta pul
for i,t in enumerate(FD):M.add(so(hiz(wb,1.0+.06*(i%3)),.2),t,.42);M.add(so(hiz(wb,1.25),.12),t+.085,.14)
o=Ork(BIT)
for t,ms in((C1[0]+.05,(76,79,84)),(C2[0]+.05,(76,79,84,88)),(TB+.02,(72,76,79,84,88,91))):
  for j,m in enumerate(ms):o.nota('Glockenspiel',m,t+j*.09,1.4,.6,.5,0,.8,.5);o.nota('Harp',m-12,t+j*.09,1,.6,.5,.1,.6,.3)
for p in(48,55,60,64,67):o.nota('CelloEnsPizz' if p<58 else 'ViolinEnsPizz',p,TB+.02,.8,.9,.5)
g=o.cikar(.4,.5);M.m+=g/np.abs(g).max()*.30
M.add(load(JNG),J,.95);M.yaz('ses.wav')
