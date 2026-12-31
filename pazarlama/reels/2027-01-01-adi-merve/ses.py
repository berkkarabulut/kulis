import sys,os;os.chdir('/home/claude/is/merve');sys.path[:0]=['/home/claude/is/ortak','/home/claude/kulis/pazarlama/reels/2027-01-01-adi-merve']
from orkestra import *
import zaman;JP=JNG;from zaman import *
MZ='/mnt/user-data/uploads/Müzikler/';EF='/mnt/user-data/uploads/Ses efektleri/';r=np.random.default_rng(3);N_=int(BIT*SR);tt=np.arange(N_)/SR
M=Mix(BIT);T=lambda d:np.arange(int(d*SR))/SR
def par(p,ss_,t,rms,env,filt=None):
  x=load(p,ss_,BIT-t+.2);x=x*(1/np.sqrt((x[:SR*12]**2).mean()))*rms
  if filt:x=bant(x,*filt)
  x=x[:int((BIT-t)*SR)];e=np.interp(t+np.arange(len(x))/SR,[a for a,_ in env],[b for _,b in env]);M.add(x*e[:,None].astype(np.float32),t)
# salonun müziği: kalabalık günde tam, sonra hoparlörden cılız, 20 Ocak'ta yok; kapı açılınca bir umut geri gelir, soruyla kesilir
leg=MZ+'Legend - Anno Domini Beats.mp3'
par(leg,24.0,0,.070,[(0,1),(2.8,1),(3.0,.42),(5.3,.42),(5.6,.9),(8.2,.8),(8.4,.45),(12.7,.45),(13.0,.0)])
par(leg,24.0+13.0,13.0,.055,[(13.0,0),(13.2,.8),(16.0,.7),(16.3,.32),(19.3,.22),(19.65,0),(BIT,0)],(420,3400))
par(leg,24.0,28.55,.075,[(28.5,1),(30.95,1),(31.0,0),(BIT,0)])
# 20 Ocak: Kuğu
par(MZ+'The Swan - The Soundlings.mp3',2.0,19.9,.034,[(19.9,0),(20.6,.8),(23.0,.75),(27.6,1),(28.15,1),(28.25,0),(BIT,0)])
par(MZ+'The Swan - The Soundlings.mp3',12.0,33.4,.034,[(33.4,0),(34.6,.9),(35.8,.8),(37.2,0),(BIT,0)])
par(EF+'Crickets with Distant Traffic.mp3',3,19.6,.020,[(19.6,0),(20.0,1),(28.2,.8),(28.4,0),(31.05,0),(31.3,.8),(34.0,.9),(35.5,0),(BIT,0)])
# konuşmalar: Yeni klarnet, Usta fagot, kapıdaki flüt
o=Ork(BIT,11);MEL=dict(y1=[69,72,74,77],y2=[72,74,77,81],y3=[74,72,74,76,77,76,79],y4=[71,71,69,69,67,66,67],y5=[69,69,71,67],y6=[67,65,64,62,60],y7=[79,84],u1=[48,48,50,48,46,45,43],u2=[46,46,45,45,43,41],u3=[43,43,41,40,38],k1=[79,79,76,74,76,79,83])
for a,b,k,q in SZ:
  for i,m in enumerate(MEL[q]):
    t=a+.05+i*.15
    if k=='u':o.nota('BassoonStac',m,t,.13,.72,.85,-.3,.3,.05)
    elif k=='y':o.nota('ClarinetStac',m,t,.12,.62,.62,.3,.3,.05)
    else:o.nota('FluteStac',m,t,.12,.6,.55,.6,.45,.05)
# tepki vurguları
for t,n,i in((5.72,'c4',0),(5.80,'e4',0),(5.88,'g4',0),(5.96,'c5',0),(6.04,'e5',0),(6.12,'g5',0)):o.nota('Harp',no(n),t,.6,.6,.30,.3)
for j,n in enumerate((67,65,62,59)):o.nota('BassoonStac',n-12,33.05+j*.20,.22,.6,.6,0,.4)
x=o.cikar(.22,.35);M.m+=x[:M.N]*.60
def tok(f,d=.3,g=1,n=.5):t=T(d);return st((np.sin(2*np.pi*(f*t+f*.35*np.exp(-t*30)/30))*np.exp(-t*(3.2/d))+n*bant(r.standard_normal(len(t)),120,2400)*np.exp(-t*26))*g)
def cinl(f,d=.9,g=1):t=T(d);return st(sum(np.sin(2*np.pi*f*k*t)*np.exp(-t*(5+4*k))/k for k in(1,2.76,5.4))*g)
for i in range(6):# sevinçten zıplama
  if i*.42<2.5:M.add(tok(150,.16,.10,.5),.42*i+.02)
def fis(d,a,b,g):t=T(d);return st(bant(r.standard_normal(len(t)),a,b)*np.sin(np.pi*t/d)**1.5*g)
M.add(fis(.55,500,5000,.05),5.68);M.add(cinl(1350,.6,.05),5.62)
M.add(fis(.45,300,2500,.05),7.35);M.add(tok(62,.55,.55,.9),7.84);M.add(cinl(780,.9,.06),7.85)
for i in range(6):M.add(tok(150,.14,.05,.5),8.3+.5*i)
for a,_ in G[1:]:M.add(tok(900,.05,.10,1),a-.02);M.add(tok(640,.06,.12,1),a+.07)  # tabela çevrilir
# kalabalık ayak sesi ve uğultu
u=bant(r.standard_normal((N_,2)).astype(np.float32),200,1500);u*=(np.interp(tt,[0,.2,5.5,7.5],[.6,1,.6,0])*(.7+.3*np.sin(2*np.pi*3.1*tt)))[:,None]*.010;M.m[:N_]+=u[:M.N]
for i in range(26):M.add(tok(r.uniform(85,130),.10,r.uniform(.03,.07),.8),r.uniform(0,6.2))
for i in range(6):M.add(tok(110,.10,.05,.8),13.4+i*.42)
kp=load(EF+'Heavy_old_wooden_doo_#1-1796416590100.mp3');kp/=np.abs(kp).max();print('kapı',len(kp)/SR);M.add(kp*.30,27.95);M.add(tok(70,.4,.30,.8),33.35);
M.add(tok(95,.3,.30,.7),28.47);M.add(tok(140,.2,.20,.6),28.93);M.add(tok(85,.3,.25,.7),29.03)
for i in range(5):M.add(tok(150,.14,.07,.5),29.4+.36*i)
M.yaz('muz.wav',-15);d=int(JNG*1000)
subprocess.run(['ffmpeg','-v','error','-y','-i','muz.wav','-i',JP,'-filter_complex',f'[1:a]aresample=48000,adelay={d}|{d},volume=0.95[j];[0:a][j]amix=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=16[a]','-map','[a]','-ar','48000','ses.wav'],check=True)
