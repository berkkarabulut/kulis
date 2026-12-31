import sys,os;os.chdir('/home/claude/is/dag');sys.path[:0]=['/home/claude/is/ortak','/home/claude/kulis/pazarlama/reels/2027-01-04-ses-kaydi']
from orkestra import *
JP=JNG
from zaman import *
MZ='/mnt/user-data/uploads/Müzikler/';EF='/mnt/user-data/uploads/Ses efektleri/';r=np.random.default_rng(3);M=Mix(BIT);T=lambda d:np.arange(int(d*SR))/SR
def par(p,a,t,rms,env,f=None):
  x=load(p,a,BIT-t+.2);x=x/np.sqrt((x[:SR*12]**2).mean())*rms
  if f:x=bant(x,*f)
  x=x[:int((BIT-t)*SR)];M.add(x*np.interp(t+np.arange(len(x))/SR,[q for q,_ in env],[q for _,q in env])[:,None].astype(np.float32),t)
o=Ork(BIT,9);D_=2**(1/12)
# yürüyüş müziği: neşeli dağ yürüyüşü (kendi bestemiz, Sol majör), sessizlikte durur, son tırmanışta büyür
b=.36
AK=[(43,(59,62,67)),(43,(59,62,67)),(48,(60,64,67)),(50,(57,62,66))]
ME=[[(0,74),(1,71),(1.5,74),(2,79),(3,78)],[(0,76),(1,74),(2,71),(3,67)],[(0,72),(1,76),(1.5,79),(2,76),(3,72)],[(0,74),(1,72),(1.5,69),(2,66),(3,69)]]
def yuru(a,z,g=1.,kat=0):
  t=a;i=0
  while t<z-.1:
    B_,A=AK[i%4]
    for k in range(4):
      if t+k*b>=z:break
      if k%2==0:o.nota('ContrabassPizz',B_ if k==0 else B_+(7 if B_<47 else -5),t+k*b,.4,.6,.44*g,0,.3)
      else:[o.nota('ViolaEnsPizz',n,t+k*b,.25,.45,.20*g,.2,.3) for n in A]
      if kat>1:[o.nota('CelloEnsSpic',n-12,t+k*b+q*b/2,.14,.6,.22*g,-.2,.35) for n in(A[0],) for q in(0,1)]
    for q,m in ME[i%4]:
      if t+q*b<z:o.nota('ClarinetStac' if kat==0 else 'FluteStac',m if kat==0 else m+12-12,t+q*b,.24,.5,.36*g,.1,.35);kat and o.nota('ViolinEnsSpic',m,t+q*b,.2,.6,.24*g,-.2,.4)
    t+=4*b;i+=1
yuru(3.0,11.05);yuru(16.4,18.4,.8);
for t,ns in((18.62,(55,58,61,64)),):[o.nota('ViolaEnsTrem',n,t,1.9,.5,.22,0,.4,.2) for n in ns]
for i in range(10):o.nota('Timpani',43,20.7+i*b*1.0,.4,.4+.05*i,.24+.035*i,0,.4)
yuru(20.7,24.75,1.15,2)
for n in(43,55,59,62,67,71,74):o.nota('CelloEnsSpic' if n<60 else 'ViolinEnsSpic',n,24.85,.6,.95,.5,0,.5,.3);o.nota('Harp',n+12,24.85+(n-43)*.012,1.8,.7,.3,0,.6)
for i,m in enumerate((79,76,72,67,64,60,55,48,43)):o.nota('ClarinetStac',m,28.45+i*.13,.13,.6,.6,0,.3)
# Buse: hızlı hızlı konuşan flüt; dağcı: fagot
SM=dict(d1=[55,58,62,67],b1=[83,86,84,83,81,83,86],b2=[81,83,84,86,84,81,79],b3=[79,83,86,84,83,81,83],b4=[88,84,81,79],b5=[79,81,83,86,83,86,88],b6=[84,83,81,83,79,81,83],b7=[86,86,84,83,81,83,84,81,79])
for a,z,q,n,h in SZ:
  for i,m in enumerate(SM[n]):
    if q=='d':o.nota('BassoonStac',m,a+.05+i*.15,.13,.75,1.0,0,.3)
    else:o.nota('FluteStac',m,a+.05+i*.15,.11,.62,.70,.25,.3)
# konuşma arasında arkada süren vıdı vıdı
for a,z in((5.2,5.8),(7.9,8.5),(10.7,11.1),(20.8,24.6)):
  t=a
  while t<z:o.nota('FluteStac',int(r.choice([79,81,83,84,86])),t,.08,.4,.20,.35,.3);t+=.15
x=o.cikar(.3,.45);M.m+=x[:M.N]*.58
par(EF+'Crickets with Distant Traffic.mp3',4,12.9,.012,[(12.9,0),(13.6,1),(16,.8),(16.4,0),(BIT,0)])
n=int(BIT*SR);tt=np.arange(n)/SR;w=bant(r.standard_normal((n,2)).astype(np.float32),180,900)*(np.interp(tt,[0,12.6,14,16.4,20.6,22,24,25.2,25.6,28,30,31],[0,0,.012,.006,.006,.030,.030,.008,.008,.010,.010,0])*(.7+.3*np.sin(2*np.pi*.35*tt)))[:,None];M.m[:n]+=w[:M.N]
# zıplama ayak sesleri
i0=int(cubuk(0))
for k in range(1,int(BIT*60)):
  i1=int(cubuk(k/60))
  if i1!=i0:
    u=T(.09);M.add(st((np.sin(2*np.pi*(170+i1*3)*u)*.6+bant(r.standard_normal(len(u)),300,2200)*.6)*np.exp(-u*48)*.075),k/60);i0=i1
M.add(load('/home/claude/kulis/src/ses/mesaj.mp3'),.15,.55)
u=T(1.1);f=np.interp(u,[0,1.1],[1500,420]);M.add(st(np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*u/1.1)**.5*.05),28.5)
u=T(.5);M.add(st((np.sin(2*np.pi*60*u)*np.exp(-u*9)+bant(r.standard_normal(len(u)),100,900)*np.exp(-u*14))*.30),29.75)
M.yaz('muz.wav',-15);d=int(JNG*1000)
subprocess.run(['ffmpeg','-v','error','-y','-i','muz.wav','-i',JP,'-filter_complex',f'[1:a]aresample=48000,adelay={d}|{d},volume=0.95[j];[0:a][j]amix=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=16[a]','-map','[a]','-ar','48000','ses.wav'],check=True)
