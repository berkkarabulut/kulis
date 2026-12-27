import sys;sys.path.insert(0,'/home/claude/is/ortak')
from orkestra import *
from zaman import *
o=Ork(BIT,4);n=o.nota
def al(m,v=127):
  R=[r for r in INS['GM-StylePerc'] if no(r.get('key',r.get('lokey')))==m and int(r.get('hivel',127))>=v];x=yuk(O+'s/'+R[0]['path']);p=np.abs(x).max(1);x=x[max(0,int(np.argmax(p>p.max()*.08))-60):];return x/np.abs(x).max()
def hiz(x,q):k=int(len(x)/q);return np.stack([np.interp(np.arange(k)*q,np.arange(len(x)),x[:,c]) for c in(0,1)],1).astype(np.float32)
so=lambda x,d:x[:int(d*SR)]*np.exp(-np.arange(len(x[:int(d*SR)]))/SR/(d/4))[:,None].astype(np.float32)
M=Mix(BIT);tah=al(76);bd=al(36);rng=np.random.default_rng(1)
# saniye tıkı: iki vuruş
for i in range(10):
  M.add(so(hiz(tah,1.0),.16),T[i],.30);M.add(so(hiz(tah,1.18),.12),T[i]+D[i]/2,.13)
# malzemenin sesi
M.add(so(hiz(bd,.62),1.2),T[0],.75);n('Timpani',36,T[0],1.2,.9,.6)
n('GM-StylePerc',59,T[1],1.4,.6,.35,0,.5,.6);n('Glockenspiel',60+7,T[1],1.4,.6,.35)
M.add(so(hiz(tah,.42),.35),T[2],.85);M.add(so(hiz(tah,.5),.3),T[2]+.02,.4)
M.add(bant(so(hiz(bd,1.7),.22),150,1600),T[3],1.2)
M.add(bant(so(hiz(bd,.95),.35),40,240),T[4],1.2)
for m,g in((91,.5),(98,.25)):n('Glockenspiel',m,T[5],2,.7,g,0,.8,.7)
for j,m in enumerate((96,91,94,89)):n('Glockenspiel',m,T[6]+j*.07,1,.4,.28,.2,.9,.4)
ka=load(U+'Downloads/Ses efektleri/drawing on paper with pencil.mp3');e=np.convolve(np.abs(ka).max(1),np.ones(4800)/4800,'same');b=max(0,int(np.argmax(e))-SR//2);k=bant(ka[b:b+int(1.3*SR)].copy(),1500,11000);k/=np.abs(k).max();k*=np.interp(np.arange(len(k))/SR,[0,.03,.5,1.3],[0,1,.6,0])[:,None].astype(np.float32);M.add(k,T[7],.40)
x=yuk(O+'s/'+[r for r in INS['ContrabassPizz']][8]['path']);x=x/np.abs(x).max();N_=int(1.1*SR);tt=np.arange(N_)/SR;hz=1.35+.22*np.sin(2*np.pi*4.4*tt)*np.exp(-tt*2.1);ix=np.cumsum(hz);ix=np.clip(ix,0,len(x)-2);M.add((np.stack([np.interp(ix,np.arange(len(x)),x[:,c]) for c in(0,1)],1)*np.exp(-tt*2.6)[:,None]).astype(np.float32),T[8],.85)
for j,m in enumerate((84,88,91,96)):n('Harp',m,T[9]+j*.10,1.2,.4,.5,.1,1,.4)
# yükselen gerilim: titreyen yaylılar
P=[57,57,58,58,59,60,61,62,63,64]
for i in range(10):
  v=.16+.62*(i/9)**1.6
  n('ViolaEnsTrem',P[i],T[i],D[i]+.05,v,.10+.26*(i/9)**1.5,.1,.4,.12);n('ViolinEnsTrem',P[i]+12,T[i],D[i]+.05,v,.05+.24*(i/9)**1.7,-.2,.4,.12)
n('GM-StylePerc',48,T[10]-2.35,2.4,.8,.55,0,.4,.1)
# sıfır: sıcak akor, uzakta havai fişek gümbürtüsü
t0=T[10]
for p in(41,48,57,60,65,69,72):
  n('CelloEnsSusVib' if p<58 else 'ViolinEnsSusVib',p,t0,2.9,.62,.30,(p-60)/60,.7,.5)
n('Timpani',41,t0,1.6,.8,.6);n('Glockenspiel',89,t0+.05,2,.4,.2)
mu=o.cikar(.5,.6);p=np.sqrt(np.convolve((mu**2).mean(1),np.ones(9600)/9600,'same')).max();M.m+=mu/p*.21*np.interp(M.t,[0,J-.1,J+.7],[1,1,0])[:,None].astype(np.float32)
L=int(1.6*SR);q=np.arange(L)/SR;ir=rng.standard_normal((L,2))*np.exp(-q/.45)[:,None];ir=sg.sosfilt(sg.butter(2,[60,900],'band',fs=SR,output='sos'),ir,axis=0);ir/=np.sqrt((ir**2).sum(0));g=so(hiz(bd,.8),.8);g=np.stack([sg.fftconvolve(g[:,c],ir[:,c]) for c in(0,1)],1).astype(np.float32);g/=np.abs(g).max()
for a,gn in((.35,.22),(.8,.14),(1.05,.20),(1.6,.12),(1.95,.18),(2.5,.13)):M.add(hiz(g,.9+.3*rng.random()),t0+a,gn)
M.add(load(JNG),J,.95);M.yaz('ses.wav')
