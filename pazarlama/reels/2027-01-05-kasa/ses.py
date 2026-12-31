import sys,os;os.chdir('/home/claude/is/kasa');sys.path[:0]=['/home/claude/is/ortak','/home/claude/kulis/pazarlama/reels/2027-01-05-kasa']
from orkestra import *
JP=JNG
from zaman import *
r=np.random.default_rng(5);M=Mix(BIT);T=lambda d:np.arange(int(d*SR))/SR;o=Ork(BIT,5)
# kasanın önü: soygun filmi havası (la minör, pizzicato + zil)
b=.42
def soygun(a,z,g=1.):
  t=a;i=0;BA=[45,45,48,40,45,45,41,40];ME=[(0,69),(1,None),(2,72),(3,71),(4,68),(5,None),(6,71),(7,64)]
  while t<z-.05:
    o.nota('ContrabassPizz',BA[i%8],t,.35,.65,.62*g,0,.35)
    if i%2:[o.nota('ViolaEnsPizz',n,t,.2,.4,.20*g,.25,.35) for n in(57,60,64)]
    m=ME[i%8][1];m and o.nota('ClarinetStac',m,t,.2,.5,.40*g,-.15,.4);m and i>=8 and o.nota('Glockenspiel',m+12,t,.6,.3,.10*g,.3,.6)
    t+=b;i+=1
soygun(.0,11.3)
for n in(33,45):o.nota('CelloEnsPizz',n+12,11.35,.6,.6,.4,0,.5)
# arkada: gizli toplantı, kıvrak tango
def tango(a,z):
  t=a;i=0;q=.30
  while t<z-.05:
    k=i%8;B_=(38,38,45,45)[(i//8)%4]
    if k in(0,3,4,6):o.nota('CelloEnsSpic',B_+12*(k==3),t,.18,.75,.42,-.1,.35);o.nota('ContrabassPizz',B_,t,.2,.6,.40,0,.3)
    if k in(2,5,7):[o.nota('ViolaEnsPizz',n,t,.16,.45,.17,.2,.35) for n in((57,62,65) if B_==38 else (57,61,64))]
    m=[74,None,73,74,77,None,76,74,69,None,70,69,74,None,None,None,76,None,75,76,79,None,77,76,73,None,74,76,69,None,None,None][i%32]
    if m:o.nota('ClarinetStac',m,t,.22,.55,.38,.1,.4)
    t+=q;i+=1
tango(12.55,DON-.02)
for n in(62,65,68,71):o.nota('ViolinEnsTrem',n,DON,1.7,.5,.13,0,.5,.3)
o.nota('ContrabassPizz',26+12,K2+.5,.5,.8,.7,0,.4)
for i,m in enumerate((69,68,65,64)):o.nota('ClarinetStac',m,26.0+i*.42,.35,.45,.42,0,.5)
SM=dict(k=[72,74,76,74,72,71,69,71],d=[45,47,48,45,43,45,47,40],o=[62,64,65,67,69,67,65,64,65,62],**{'1':[57,64]},**{'2':[55,57,60,57,55]},**{'4':[64,62,60,62,64,60,57]},x=[74,72,76])
for a,z,q,m,h in SZ:
  for i in range(h):
    ins={'k':'ViolinEnsPizz','d':'BassoonStac','x':'ViolinEnsPizz'}.get(q,'ClarinetStac');n=SM[q][i%len(SM[q])]
    if q in'1245':o.nota('BassoonStac',n,a+.05+i*.15,.12,.8,.85,0,.3)
    else:o.nota(ins,n,a+.05+i*(.15 if q!='x' else .17),.14,.7,(1.0 if q=='d' else .8 if q=='o' else 1.05)*(.55 if q=='x' else 1),0,.3 if q!='x' else .7)
  if q=='d' and h==1:o.nota('BassoonStac',38,a+.05,.2,.9,1.0,0,.4)
x=o.cikar(.3,.45);M.m+=x[:M.N]*.60
# kilit: ağır metal
for j,k in enumerate(KL):
  u=T(.30);M.add(st(bant(r.standard_normal(len(u)),700,3500)*np.linspace(.2,1,len(u))*.05),k-.30)
  u=T(1.3);y=np.sin(2*np.pi*(52+4*j)*u)*np.exp(-u*7)*.9+sum(np.sin(2*np.pi*f*u)*np.exp(-u*d_)*g for f,d_,g in((213,9,.30),(341,11,.22),(587,14,.16),(1130,20,.10)))+bant(r.standard_normal(len(u)),300,4000)*np.exp(-u*55)*.9;M.add(st(y)*(.30+.05*(j==3)),k)
for j in range(16):u=T(.03);M.add(st(r.standard_normal(len(u))*np.exp(-u*260)*.09),7.95+j*.065)
u=T(.9);M.add(st(bant(r.standard_normal(len(u)),1800,7000)*np.sin(np.pi*u/.9)*.10),2.4)
u=T(.18);M.add(st(np.sin(2*np.pi*130*u)*np.exp(-u*30)*.25),3.18)
def guguk(t,f=430,g=.07,pan=0):
  for d0,d1,k in((0,.16,1.),(.20,.42,1.12),(.66,.22,.95)):
    u=T(d1);w=np.sin(2*np.pi*(f*k*u+1.6*np.sin(2*np.pi*26*u)/6))*np.sin(np.pi*u/d1)**.6*g*(.7+.3*np.sin(2*np.pi*26*u));y=st(w);y[:,0]*=1-pan;y[:,1]*=1+pan;M.add(y,t+d0)
for t,f,p in((11.7,400,0),(12.7,430,-.4),(15.5,470,-.5),(18.5,455,.5),(19.3,410,-.2),(26.9,420,.2)):guguk(t,f,.035 if t in(11.7,26.9) else .07,p)
for j in range(9):u=T(.07);M.add(st(bant(r.standard_normal(len(u)),200,1600)*np.sin(np.pi*u/.07)*.12),KUZ+j*.085)
for j in range(24):u=T(.012);M.add(st(r.standard_normal(len(u))*.05),15.66+j*.021+r.uniform(0,.02))
n=int(BIT*SR);tt=np.arange(n)/SR;g=bant(r.standard_normal((n,2)).astype(np.float32),60,300)*np.interp(tt,[0,.5,J,J+2],[0,.007,.007,0])[:,None];M.m[:n]+=g[:M.N]
u=T(.35);M.add(st(np.sin(2*np.pi*(700*u+900*u*u))*np.exp(-u*9)*.10),DON)
M.yaz('muz.wav',-15);d=int(JNG*1000)
subprocess.run(['ffmpeg','-v','error','-y','-i','muz.wav','-i',JP,'-filter_complex',f'[1:a]aresample=48000,adelay={d}|{d},volume=0.95[j];[0:a][j]amix=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=16[a]','-map','[a]','-ar','48000','ses.wav'],check=True)
