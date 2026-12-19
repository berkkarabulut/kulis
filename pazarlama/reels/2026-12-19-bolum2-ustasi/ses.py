# Ses karışımı: müzik + site sesleri + tuş tıkırtısı + jingle. python3 ses.py v1
import json,sys,subprocess,numpy as np,scipy.io.wavfile as wf
V=sys.argv[1];D=f"/tmp/b2/{V}";J=json.load(open(f"{D}/ses.json"));SR=44100;DUR=J["dur"]
subprocess.run(["python3","muzik.py",V,str(J["jingle"]+1.5),f"{D}/muzik.wav"],check=True)
def load(p):
  out=subprocess.run(["ffmpeg","-v","error","-i",p,"-f","f32le","-ac","2","-ar",str(SR),"-"],capture_output=True).stdout
  return np.frombuffer(out,np.float32).reshape(-1,2).copy()
N=int(SR*DUR);mix=np.zeros((N,2),np.float32)
def add(x,t,g=1.):
  i=int(t*SR);
  if i>=N:return
  j=min(N,i+len(x));mix[i:j]+=x[:j-i]*g
m=load(f"{D}/muzik.wav");jt=J["jingle"]
# müzik jingle'dan önce yavaşça kısılır
env=np.ones(len(m),np.float32);t=np.arange(len(m))/SR;env*=np.clip((jt+.6-t)/1.6,0,1);add(m*env[:,None],0,.55)
S={k:load(f"/home/claude/kulis/src/ses/{k}.mp3") for k in ["mesaj","istek"]}
SEV={"mesaj":.9,"istek":.8}  # sitedeki seviyeler (72-mesaj-sesi.js)
for k,tt in J["sfx"]:add(S[k],tt,SEV[k]*.62)
rng=np.random.default_rng(1)
for tt in J["keys"]:
  n=int(SR*.035);x=rng.standard_normal(n)*np.exp(-np.arange(n)/SR/.006);x=np.convolve(x,np.ones(6)/6,'same')
  add(np.stack([x,x],1).astype(np.float32)*.03*(.7+.6*rng.random()),tt)
add(load("/home/claude/kulis/pazarlama/ses/kulis-jingle.mp3"),jt,1.0)
f=np.clip(np.arange(N)/SR/.3,0,1)*np.clip((DUR-np.arange(N)/SR)/.8,0,1);mix*=f[:,None]
mix/=max(1e-6,np.abs(mix).max())/.9;wf.write(f"{D}/ham.wav",SR,(mix*32767).astype(np.int16))
subprocess.run(["ffmpeg","-v","error","-y","-i",f"{D}/ham.wav","-af","loudnorm=I=-14:TP=-1.5:LRA=11","-ar","48000",f"{D}/ses.wav"],check=True);print("ses ok",V)
