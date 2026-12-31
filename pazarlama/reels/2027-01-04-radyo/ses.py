import sys,os,json;V='/home/claude/is/radyo/v1';os.chdir(V);sys.path[:0]=['/home/claude/is/ortak']
from orkestra import *
J=json.load(open('ses.json'));BIT=J['dur'];R=J['radyo'];C1=J['studyo'];Ca=J['Ca'];JT=J['jingle'];MZ='/mnt/user-data/uploads/Müzikler/';r=np.random.default_rng(2)
M=Mix(BIT);T=lambda d:np.arange(int(d*SR))/SR
def par(ad,a,t,z,rms,env,f=None):
  x=load(MZ+ad,a,z-t);x=x/np.sqrt((x**2).mean())*rms
  if f:x=bant(x,*f)
  M.add(x*np.interp(t+np.arange(len(x))/SR,[q for q,_ in env],[q for _,q in env])[:,None].astype(np.float32),t)
AC,MB=R[2],R[7]
par('Night Snow - Asher Fulero.mp3',float(os.environ.get('B0','8')),0,R[0]+1.5,.036,[(0,.35),(4.6,1),(R[0]-.6,1),(R[0]+.4,0)])
D_='Dance With You - Everet Almond.mp3';B1=float(os.environ.get('B1','0'))
u1=R[1]-.3
par(D_,B1,MB,u1+.6,.085,[(MB,0),(MB+.15,1),(u1,1),(u1+.6,0)],(260,3000))      # radyodan gelen ses: dar bant
par(D_,B1+u1-MB,u1,JT+1.3,.056,[(u1,0),(u1+.7,1),(JT-.4,1),(JT+1.2,0)])
n=int(BIT*SR);tt=np.arange(n)/SR
# radyo cızırtısı, istasyon arama
c=bant(r.standard_normal((n,2)).astype(np.float32),500,3800)*np.interp(tt,[AC,AC+.05,AC+.5,AC+1.5,AC+1.75,MB,R[1]-.2,R[1]],[0,.05,.075,.075,.010,.008,.006,0])[:,None];M.m[:n]+=c[:M.N]
u=T(1.1);f=600+900*np.abs(np.sin(u*7))+300*np.sin(u*31);M.add(st(np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*u/1.1)*.035),AC+.45)
u=T(.05);M.add(st((np.sin(2*np.pi*900*u)*.5+r.standard_normal(len(u)))*np.exp(-u*140)*.22),AC)
# sunucunun "sesi": radyodan mırıltı gibi hece hece çello
o=Ork(BIT,4)
for a0,ns in((R[3],(50,53,55,53,50,52,53)),(R[4],(50,53,57,55,53)),(R[5],(53,55,57,58,57,55,53,50))):
  for i,m in enumerate(ns):o.nota('CelloEnsSpic',m,a0+.08+i*.16,.15,.5,.9,0,.15)
x=bant(o.cikar(.12,.45),200,2600);M.m+=x[:M.N]*1.1
g=bant(r.standard_normal((n,2)).astype(np.float32),90,600)*np.interp(tt,[0,4,5,R[0],C1[0],BIT],[.008,.008,.002,.002,.002,0])[:,None];M.m[:n]+=g[:M.N]
S={k:load(f'/home/claude/kulis/src/ses/{k}.mp3') for k in('mesaj','istek')}
for k,tt_ in J['sfx']:M.add(S[k],tt_,{'mesaj':.9,'istek':.8}[k]*.55)
for tt_ in J['keys']:q=int(SR*.035);y=np.convolve(r.standard_normal(q)*np.exp(-np.arange(q)/SR/.006),np.ones(6)/6,'same');M.add(st(y)*.022*(.7+.6*r.random()),tt_)
M.yaz('muz.wav',-15);d=int(JT*1000)
subprocess.run(['ffmpeg','-v','error','-y','-i','muz.wav','-i',JNG,'-filter_complex',f'[1:a]aresample=48000,adelay={d}|{d},volume=0.95[j];[0:a][j]amix=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=16[a]','-map','[a]','-ar','48000','ses.wav'],check=True);print('jingle',JT,'bitiş',BIT)
