import sys,os,json;V='/home/claude/is/topuk/v1';os.chdir(V);sys.path[:0]=['/home/claude/is/ortak']
from orkestra import *
J=json.load(open('ses.json'));BIT=J['dur'];T1=J['tavan'];C1=J['cephe'];Ca=J['Ca'];JT=J['jingle'];MZ='/mnt/user-data/uploads/Müzikler/';r=np.random.default_rng(2)
M=Mix(BIT);T=lambda d:np.arange(int(d*SR))/SR
x=load(MZ+'Drifting Memories - The Mini Vandals.mp3',float(os.environ.get('B0','6')),BIT);x=x/np.sqrt((x**2).mean())*.050
env=[(0,0),(3.2,0),(4.6,1),(T1[0]-.2,1),(T1[0]+.3,0),(T1[1]-.2,0),(T1[1]+.8,.9),(C1[0]-.2,.9),(C1[0]+.5,.12),(C1[3]+.6,.12),(C1[3]+1.8,1),(JT-.4,.9),(JT+1.2,0),(BIT,0)]
M.add(x*np.interp(np.arange(len(x))/SR,[a for a,_ in env],[b for _,b in env])[:,None].astype(np.float32),0)
def topuk(g,ton=1.):  # üst kattan gelen topuk: tok gövde + sert uç, tavandan süzülmüş
  t=T(.32);y=np.sin(2*np.pi*(118*ton*t+3*np.exp(-t*60)))*np.exp(-t*26)+.55*np.sin(2*np.pi*245*ton*t)*np.exp(-t*48)+.5*bant(r.standard_normal(len(t)),300,1500)*np.exp(-t*90);return st(y*g)
t=.35;i=0
while t<4.3:M.add(topuk(.20*(1 if i%2 else .86)*(1-.35*abs(t-2)/2),1.05 if i%2 else .97)*np.array([.8+.2*np.sin(t),.8-.2*np.sin(t)],np.float32),t);t+=.46;i+=1
for k in T1[2:4]:M.add(topuk(.95),k);M.add(topuk(.45,.6),k+.004)
for k in C1[2:4]:
  u=T(.25);M.add(st((np.sin(2*np.pi*172*u)*np.exp(-u*30)+.7*bant(r.standard_normal(len(u)),500,2600)*np.exp(-u*80))*.62),k);M.add(topuk(.35,.8),k)
# lamba gıcırtısı ve sıva
for j in range(6):u=T(.22);M.add(st(np.sin(2*np.pi*(1450+90*np.sin(u*30))*u)*np.sin(np.pi*u/.22)**2*.010*np.exp(-j*.3)),T1[3]+.5+j*.68)
u=T(2.0);M.add(st(bant(r.standard_normal(len(u)),3000,9000)*np.exp(-u*1.6)*(r.random(len(u))>.985)*.25),T1[2]+.1)
n=int(BIT*SR);tt=np.arange(n)/SR;gece=bant(r.standard_normal((n,2)).astype(np.float32),90,700)*np.interp(tt,[0,4,5,T1[0],T1[0]+.4,T1[1],C1[0],C1[0]+.5,C1[1],C1[1]+1],[.010,.010,.002,.002,.012,.003,.003,.012,.010,.002])[:,None];M.m[:n]+=gece[:M.N]
S={k:load(f'/home/claude/kulis/src/ses/{k}.mp3') for k in('mesaj','istek')}
for k,tt_ in J['sfx']:M.add(S[k],tt_,{'mesaj':.9,'istek':.8}[k]*.55)
for tt_ in J['keys']:q=int(SR*.035);y=np.convolve(r.standard_normal(q)*np.exp(-np.arange(q)/SR/.006),np.ones(6)/6,'same');M.add(st(y)*.022*(.7+.6*r.random()),tt_)
M.yaz('muz.wav',-15);d=int(JT*1000)
subprocess.run(['ffmpeg','-v','error','-y','-i','muz.wav','-i',JNG,'-filter_complex',f'[1:a]aresample=48000,adelay={d}|{d},volume=0.95[j];[0:a][j]amix=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=16[a]','-map','[a]','-ar','48000','ses.wav'],check=True);print('jingle',JT,'bitiş',BIT)
