# Doktor reels sesi. python3 ses.py -> ses.wav
import sys,json,subprocess,numpy as np,scipy.io.wavfile as wf,scipy.signal as sg
H='/home/claude/kulis/pazarlama/reels/2026-12-25-doktor';sys.path.insert(0,H)
from studyo import *
P=json.load(open('/tmp/r/p.json'));D=P['son'];N=int(SR*D);ses=np.zeros((N,2),np.float32);muz=np.zeros((N,2),np.float32);ef=np.zeros((N,2),np.float32)
def L(p,c=2,a=0,s=None):return np.frombuffer(subprocess.run(["ffmpeg","-v","error","-ss",str(a)]+(["-t",str(s)] if s else [])+["-i",p,"-f","f32le","-ac",str(c),"-ar",str(SR),"-"],capture_output=True).stdout,np.float32).reshape(-1,c).copy()
def add(b,x,t,g=1.):
  i=int(t*SR);j=min(N,i+len(x));b[i:j]+=x[:j-i]*g
rms=lambda y:np.sqrt((y[np.abs(y).max(1)>.03]**2).mean())
def nr(x,r):return x*(r/max(rms(x/np.abs(x).max())*1,1e-6))/np.abs(x).max()
def kes(x,s,f=.3):
  x=x[:int(s*SR)];q=np.arange(len(x))/SR;return x*np.clip((s-q)/f,0,1)[:,None]
V=.17
TE=dict(bas=1.5,orta=-2,parlak=4,tiz=5);SU=dict(bas=-4.5,orta=-4,parlak=0,tiz=-3);SP=dict(yanki=.05,sure=.25,bas=0,orta=-1.5,parlak=2.5,tiz=1.5)
k='/tmp/k/'
add(ses,nr(studyo(L(H+'/ses/teyze-kisa.mp3',1)[:,0],yanki=.16,**TE),V),0)
add(ses,nr(studyo(L(k+'sunucu.wav',1)[:,0],yanki=.16,**SU),V*1.05),P['sun']);add(ses,nr(studyo(L(k+'reji.wav',1)[:,0],yanki=.16,**SU),V*1.05),P['fay']+.04)
for a,t in(('sondakika',P['hab']+.12),('fayans',P['gaz']+.62),('ucay',P['mut']+.3),('herkes',P['kul']+.4),('peki',34.1),('bulundu',P['kor']+.95)):add(ses,nr(studyo(L(k+a+'.wav',1)[:,0],**SP),V*1.08),t)
# efektler (ElevenLabs efekt kütüphanesi, ücretsiz indirilenler + sitenin kendi sesleri)
E='/tmp/k2/ef-';pk=lambda x,p:x/np.abs(x).max()*p
u=L(E+'ugultu.opus');u=np.concatenate([u[:int(11.6*SR)],u[:int(4*SR)]]);x=nr(u,.016);q=np.arange(len(x))/SR;x*=(np.clip(q/.4,0,1)*np.clip((P['hab']-q)/.3,0,1))[:,None];add(ef,x,0)
add(ef,kes(pk(L(E+'gasp.opus'),.34),1.9,.6),4.55)
add(ef,pk(L(E+'gerilim.opus'),.42),P['sun']+4.92)
tas=pk(L(E+'tas.opus'),1.);i0=np.argmax(np.abs(tas).max(1)>.12);tas=tas[max(0,i0-400):]
hz=lambda x,h:sg.resample_poly(x,100,int(100*h)).astype(np.float32)
for t,h,g,s in json.load(open('/tmp/r/tas.json')):add(ef,kes(hz(tas,h),s,.18),t,.42*g)
add(ef,pk(L(E+'sondakika.opus'),.5),P['hab']-.12)
gz=pk(L(E+'gazete.opus'),1.);i0=np.argmax(np.abs(gz).max(1)>.3)/SR
for a,g,h in((.05,.7,1.),(.72,.62,1.08),(1.4,.78,.93)):add(ef,hz(gz,h),P['gaz']+a+.2-i0/h,g)
add(ef,kes(pk(L('vhs.mp3'),.5),P['mut']-P['rew']+.25,.2),P['rew'])
add(ef,pk(L(E+'titresim.opus'),.3),P['dok']-.75);add(ef,kes(pk(L('isilti.wav'),.34),2.4,1.2),P['dok']+.35)
S='/home/claude/kulis/src/ses/';ms=L(S+'mesaj.mp3');iss=L(S+'istek.mp3');tu=pk(L('tus.mp3'),1.)
for t,_,tip in P['q']:
  if tip=='gel':add(ef,ms,t,.62)
  if tip=='ist':add(ef,iss,t,.62)
add(ef,ms,33.95,.5)
b=[t for t,_,tip in P['q'] if tip=='tus'];g=[[b[0]]]
for x,y in zip(b,b[1:]):
  if y-x>.3:g[-1].append(x);g.append([y])
g[-1].append(b[-1])
for (x,y),o in zip(g,(1.,4.)):add(ef,kes(tu[int(o*SR):],y-x+.12,.08),x,.16)
add(ef,kes(pk(L('perde.wav'),.4),4.2,1.4),P['kor']-.25)
# müzik: mutfaktan perdeye kadar, jingle'dan önce susar
m=L('muzik.mp3',a=json.load(open('/tmp/r/muz.json'))['a'],s=P['J']-P['mut']+1);m=m/np.sqrt((m**2).mean())*.075;q=np.arange(len(m))/SR+P['mut'];m*=np.interp(q,[P['mut'],P['mut']+.8,P['per']+1.2,P['kor']+.2,P['J']-1.4,P['J']+.1],[0,1,1,1.25,1.0,0])[:,None];add(muz,m,P['mut'])
e=sg.sosfiltfilt(sg.butter(1,3,'low',fs=SR,output='sos'),(np.abs(ses).max(1)>.02).astype(float));muz*=(1-.62*np.clip(e,0,1))[:,None].astype(np.float32);ef*=(1-.25*np.clip(e,0,1))[:,None].astype(np.float32)
mix=ses+ef+muz;add(mix,L('/home/claude/kulis/pazarlama/ses/kulis-jingle.mp3'),P['J'],.62)
q=np.arange(N)/SR;mix*=np.clip((D-q)/.5,0,1)[:,None].astype(np.float32);mix=np.tanh(mix/.85)*.85
wf.write('/tmp/r/ham.wav',SR,(mix/np.abs(mix).max()*.92*32767).astype(np.int16))
subprocess.run("ffmpeg -v error -y -i /tmp/r/ham.wav -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 /tmp/r/ses.wav".split(),check=True)
def db(a,b):return ' '.join('%s %.0f'%(n,20*np.log10(np.sqrt((z[int(a*SR):int(b*SR)]**2).mean())+1e-9)) for n,z in(('ses',ses),('efekt',ef),('müzik',muz)))
for a,b in((0,4.4),(4.5,5.7),(5.7,11.5),(14.2,19.3),(24.3,26),(36.5,44),(47.3,52)):print(a,b,db(a,b))
