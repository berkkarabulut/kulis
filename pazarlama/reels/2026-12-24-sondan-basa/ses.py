# Ses: ElevenLabs "Echoes of Lost Messages" + yumuşak kaydırma sesi + jingle
import subprocess,numpy as np,scipy.io.wavfile as wf,scipy.signal as sg,json,sys
P=json.load(open('p.json'));SR=48000;DUR=P['dur'];N=int(SR*DUR);mix=np.zeros((N,2),np.float32);J=P['j'];Z=P['z']
def load(p):return np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",p,"-f","f32le","-ac","2","-ar",str(SR),"-"],capture_output=True).stdout,np.float32).reshape(-1,2).copy()
def add(x,t,g=1.):
  i=int(t*SR);j=min(N,i+len(x));mix[i:j]+=x[:j-i]*g
m=load('m.mp3');k=int(3.0*SR);f=int(.6*SR);a=m[:k+f].copy();a[-f:]*=np.linspace(1,0,f)[:,None];b=m[int(7.3*SR):].copy();b[:f]*=np.linspace(0,1,f)[:,None]
M=np.zeros((N,2),np.float32);M[:len(a)]+=a;n=min(len(b),N-k);M[k:k+n]+=b[:n]
t=np.arange(N)/SR;M*=(np.interp(t,[J-1.6,J+.8],[1,0]))[:,None];mix+=M*(.13/np.sqrt((M[M!=0]**2).mean()))
rng=np.random.default_rng(3)
for i in range(6):
  s,e=Z[i][1],Z[i+1][0];d=e-s+.25;n=int(d*SR);x=rng.standard_normal((n,2)).astype(np.float32);x=sg.sosfilt(sg.butter(2,[260,1500],'band',fs=SR,output='sos'),x,axis=0);q=np.linspace(0,1,n);x*=(np.sin(np.pi*q)**3)[:,None];add(x.astype(np.float32),s,.045)
  for c in range(17): # parmak altı tık
    u=(c+.5)/17;tt=s+(e-s)*(.5+.5*np.sign(u-.5)*abs(2*u-1)**.55 if u!=.5 else .5);n=int(.02*SR);y=np.sin(2*np.pi*1500*np.arange(n)/SR)*np.exp(-np.arange(n)/SR/.0028);add(np.stack([y,y],1).astype(np.float32),tt,.022*(.6+.5*rng.random()))
add(load('/home/claude/kulis/pazarlama/ses/kulis-jingle.mp3'),J,.95)
mix*=(np.clip((DUR-t)/.6,0,1))[:,None];mix/=np.abs(mix).max()/.9
wf.write('ham.wav',SR,(mix*32767).astype(np.int16));subprocess.run("ffmpeg -v error -y -i ham.wav -af loudnorm=I=-14:TP=-1.5:LRA=14 -ar 48000 ses.wav".split(),check=True);print('ses',DUR)
