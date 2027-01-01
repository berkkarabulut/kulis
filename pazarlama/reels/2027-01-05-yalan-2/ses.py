# Müzik: Çaykovski, "Şeker Perisinin Dansı" (kamu malı), VSCO-2-CE gerçek enstrüman kayıtlarıyla.
import sys;sys.path.insert(0,'/home/claude/is/ortak')
from orkestra import *
from zaman import *
o=Ork(BIT);b8=.3;n=o.nota
def celesta(m,t,d,v=.5):n('Glockenspiel',m,t,.9,v,.34,.12,.5,.25);n('Harp',m-12,t,.6,v,.30,-.12,.4,.2)
G5,E5,FS5,DS5,D5,CS5,C5,B4=79,76,78,75,74,73,72,71
F1=[(1,.5,G5),(1.5,.5,E5),(2,1,G5),(3,1,FS5),(4,1,DS5),(5,1,E5),(6,.5,D5),(6.5,.5,D5),(7,1,D5),(8,.5,CS5),(8.5,.5,CS5),(9,1,CS5),(10,.5,C5),(10.5,.5,C5),(11,1,C5),(12,.5,B4),(12.5,.5,E5),(13,.5,C5),(13.5,.5,E5),(14,1,B4)]
F2=[(1,.5,G5),(1.5,.5,E5),(2,1,G5),(3,1,FS5),(4,1,84),(5,1,83),(6,.5,G5),(6.5,.5,G5),(7,1,G5),(8,.5,FS5),(8.5,.5,FS5),(9,1,FS5),(10,.5,E5),(10.5,.5,E5),(11,1,E5),(12,.5,DS5),(12.5,.5,FS5),(13,.5,E5),(13.5,.5,FS5),(14,1,DS5)]
EM,A7,AM,B7=(40,[55,59,64]),(37,[55,57,64]),(36,[52,57,60]),(35,[54,57,63])
def esl(t0,ak,v=.5,k=1):
  for i,(b,a) in enumerate(ak):
    t=t0+i*2*b8;n('ContrabassPizz',b if b>=36 else b+12,t,.5,v,.42,.25);n('CelloEnsPizz',b,t,.5,v,.40,.15)
    for p in a:n('ViolaEnsPizz',p,t+b8,.35,v*.85,.20,-.15)
esl(0,[EM]*4,.42)
def tema(t0,F,ak,v,N=99):
  for a,d,m in F:
    if a<N:celesta(m,t0+a*b8,d*b8,v)
  esl(t0,ak,v*.95)
tema(SO[0],F1,[EM,EM,EM,EM,A7,AM,EM,EM],.50);tema(SO[2],F2,[EM,EM,AM,EM,B7,AM,B7,B7],.62)
# kahkaha: fagot, klarnet ve viyola aynı anda 'ha ha'; her krizde tizleşir
for n_,(t,g) in enumerate(HA):
  gr=0 if n_<3 else 1 if n_<8 else 2;k=n_-(0,3,8)[gr];bas=(59,64,71)[gr];m=bas-[0,1,3,4,6,7,8,10,11,13][k] if gr<2 else bas+[0,-2,1,-1,2,0,3,1,4,5][k]
  v=.55+.2*gr;n('BassoonStac',max(40,m-12),t,.10,v+.1,.62,.1,.2);n('ClarinetStac',m,t,.09,v,.34+.10*gr,-.15,.2)
  if gr>0:n('ViolaEnsPizz',max(48,m-5),t,.1,v,.26,.2)
  if gr>1:n('FluteStac',m+12,t,.08,v,.26,-.2);n('ViolinEnsSpic',m+12,t,.08,v,.22,.25)
  n('Timpani',47,t,.12,.3+.15*gr,.16+.05*gr,0,.3)
for p in PF:n('BassoonStac',58,p,.07,.35,.30,.1,.1)
# kopuş: gülerek masaya iniş, sonda iç çekiş
for i,m in enumerate([76,74,71,73,69,71,67,66,64]):n('ClarinetStac',m,KOP+.03+i*.145,.09,.7-.04*i,.34-.015*i,-.1+.03*i);n('BassoonStac',m-24,KOP+.03+i*.145,.09,.6-.03*i,.34,.1)
n('CelloEnsPizz',52,SAC,.5,.7,.6,.1);n('ContrabassPizz',40,SAC,.5,.7,.6,.2)
for h,g in HA:
  pass
# halka ve yazı
for j,(a,m) in enumerate([(0,64),(.25,63),(.5,62),(.75,61)]):n('ViolaEnsPizz',m,DAI+a,.3,.55,.36,-.1);n('CelloEnsPizz',m-12,DAI+a,.3,.55,.36,.1)
q=(YSON-YAZ)/8/.5*.5
for a,d,m in F1[:9]:celesta(m,YAZ-.1+(a-1)*q,d*q,.62)
esl_b=b8
for i in range(4):n('ContrabassPizz',40,YAZ-.1+i*2*q,.4,.6,.42,.2);[n('ViolaEnsPizz',p,YAZ-.1+(i*2+1)*q,.3,.5,.2,-.1) for p in(55,59)]
for t,ps in((YSON+.12,(47,59,63)),(ALT+.02,(40,52,59,64))):
  for p in ps:n('CelloEnsPizz' if p<55 else 'ViolinEnsPizz',p,t,.6,.85,.55)
  n('Timpani',47 if ps[0]==47 else 40,t,.6,.6,.35)
celesta(88,ALT+.02,1,.7)
mu=o.cikar();mu*=np.interp(np.arange(len(mu))/SR,[0,KZ-.02,KZ+.18,PF[0]-.06,PF[0]-.05,SAC+.45,99],[1,1,0,0,1,1,1])[:,None]
M=Mix(BIT);r0=np.sqrt((mu[int(SO[0]*SR):int(KZ*SR)]**2).mean());M.m+=mu/r0*.105
# kalem: gerçek kâğıda çizim kaydı, iğnenin hızına göre
import importlib.util,types
import kur
tt=np.arange(0,ALT+.6,1/240);Pq=np.array([kur.uc_m(t) if t<KOP else kur.uc_s(t)[0] for t in tt]);mk=np.array([1 if t<KOP else kur.uc_s(t)[1] for t in tt]);hz=np.r_[0,np.hypot(*np.diff(Pq,axis=0).T)]*240*mk;hz=np.convolve(hz,np.ones(7)/7,'same');en=np.clip(hz/14,0,1)**.8
ka=np.random.default_rng(4).standard_normal((M.N,2)).astype(np.float32);ka=bant(ka,1100,6500)*.6+bant(ka,380,900)*.5;gr=np.abs(bant(np.random.default_rng(8).standard_normal((M.N,1)).astype(np.float32),8,60))[:,0];ka*=(.45+.55*gr/gr.max()*3)[:,None];ka/=np.abs(ka).max()
M.m+=ka*np.interp(M.t,tt,en,right=0)[:,None].astype(np.float32)*.20
# motor uğultusu
g=np.random.default_rng(2).standard_normal((M.N,2)).astype(np.float32);uy=bant(g,90,420)*.9+st(np.sin(2*np.pi*98*M.t)*.25+np.sin(2*np.pi*196*M.t+.4)*.12);M.m+=uy*np.interp(M.t,[0,KZ,KZ+.3,KAOS,SAC,SAC+.3,J,J+.6],[.010,.010,.030,.036,.05,.012,.010,0])[:,None].astype(np.float32)
gl=load('/home/claude/kulis/src/ses/mesaj.mp3');gl/=np.abs(gl).max();M.add(gl,TEL,.6)
for s in(TEL+.02,TEL+.22):
  q=np.arange(int(.13*SR))/SR;z=np.sign(np.sin(2*np.pi*172*q))*.5+np.sin(2*np.pi*344*q)*.4;z*=np.minimum(1,np.minimum(q/.012,(q[-1]-q)/.03));M.add(bant(st(z),140,2600),s,.12)
M.add(load(JNG),J,.95);M.yaz('ses.wav')
