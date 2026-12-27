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
tema(SO[0],F1,[EM,EM,EM,EM,A7,AM,EM,EM],.50);tema(SO[2],F2,[EM,EM,AM,EM,B7,AM,B7,B7],.58)
tema(SO[4],F1,[EM]*4,.72,8)
for i in range(8):n('BassoonStac',52 if i%2==0 else 47,SO[4]+i*b8,.15,.6,.22,.2)
# kaos
t=KAOS;i=0
while t<SAC-.03:
  k=(t-KAOS)/(SAC-KAOS);n('Timpani',47,t,.2,.35+.6*k,.16+.24*k,.1,.4,.1)
  m=52+int(26*k)+(i%3);n('ViolinEnsSpic',m+12,t,.09,.7+.3*k,.34,-.3);n('ViolaEnsSpic' if 'ViolaEnsSpic' in INS else 'CelloEnsSpic',m,t,.09,.7+.3*k,.32,.2)
  if i%2==0:n('ClarinetStac',m+12,t,.09,.8,.18,0);n('FluteStac',m+24,t,.09,.8,.16,-.1)
  t+=.075;i+=1
for p in(40,47):n('CelloEnsSpic',p,SAC,.2,1,.6,.1);n('ContrabassPizz',p,SAC,.4,1,.6,.2)
n('Timpani',47,SAC,.7,1,.6)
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
mu=o.cikar();mu*=np.interp(np.arange(len(mu))/SR,[0,KZ-.02,KZ+.18,KAOS-.02,KAOS,SAC+.45,SAC+.8,SAC+.85,J-.1,J+.6,99],[1,1,0,0,1,1,.0,1,1,0,0])[:,None]
M=Mix(BIT);r0=np.sqrt((mu[int(SO[0]*SR):int(KZ*SR)]**2).mean());M.m+=mu/r0*.105
# kalem: gerçek kâğıda çizim kaydı, iğnenin hızına göre
import importlib.util,types
import kur
tt=np.arange(0,ALT+.6,1/240);Pq=np.array([kur.uc_m(t) if t<KOP else kur.uc_s(t)[0] for t in tt]);mk=np.array([1 if t<KOP else kur.uc_s(t)[1] for t in tt]);hz=np.r_[0,np.hypot(*np.diff(Pq,axis=0).T)]*240*mk;hz=np.convolve(hz,np.ones(7)/7,'same');en=np.clip(hz/14,0,1)**.8
ka=load(U+'Downloads/Ses efektleri/drawing on paper with pencil.mp3');p=np.abs(ka).max(1);p=np.convolve(p,np.ones(2400)/2400,'same');i=int(np.argmax(np.convolve(p,np.ones(SR*3)/SR/3,'same')));ka=ka[max(0,i-SR*2):i+SR*2];ka=ka/(np.convolve(np.abs(ka).max(1),np.ones(1200)/1200,'same')[:,None]+.02*np.abs(ka).max());ka=np.tile(ka,(int(BIT/4)+2,1))[:M.N];ka/=np.abs(ka).max();ka=bant(ka,500,9000)
M.m+=ka*np.interp(M.t,tt,en,right=0)[:,None].astype(np.float32)*.42
# motor uğultusu
g=np.random.default_rng(2).standard_normal((M.N,2)).astype(np.float32);uy=bant(g,90,420)*.9+st(np.sin(2*np.pi*98*M.t)*.25+np.sin(2*np.pi*196*M.t+.4)*.12);M.m+=uy*np.interp(M.t,[0,KZ,KZ+.3,KAOS,SAC,SAC+.3,J,J+.6],[.010,.010,.030,.036,.05,.012,.010,0])[:,None].astype(np.float32)
w=load(U+'Downloads/Ses efektleri/Soft_airy_whoosh_tra_#1-1796416568314.mp3');M.add(w,KAOS+.35,.40);bo=load(U+'Downloads/Ses efektleri/Deep_cinematic_boom__#1-1796416561697.mp3');M.add(bo[:int(2.2*SR)]*np.linspace(1,0,int(2.2*SR))[:,None].astype(np.float32),KOP,.35)
gl=load('/home/claude/kulis/src/ses/mesaj.mp3');gl/=np.abs(gl).max();M.add(gl,TEL,.6)
for s in(TEL+.02,TEL+.22):
  q=np.arange(int(.13*SR))/SR;z=np.sign(np.sin(2*np.pi*172*q))*.5+np.sin(2*np.pi*344*q)*.4;z*=np.minimum(1,np.minimum(q/.012,(q[-1]-q)/.03));M.add(bant(st(z),140,2600),s,.12)
M.add(load(JNG),J,.95);M.yaz('ses.wav')
