# Ses karışımı: ElevenLabs müziği + efektler + site sesleri + tuş + jingle. python3 ses.py v1
import json,sys,subprocess,numpy as np,scipy.io.wavfile as wf
V=sys.argv[1];D=f"/tmp/b3/{V}";J=json.load(open(f"{D}/ses.json"));SR=44100;DUR=J["dur"];N=int(SR*DUR);mix=np.zeros((N,2),np.float32)
def load(p,off=0):return np.frombuffer(subprocess.run(["ffmpeg","-v","error","-ss",str(off),"-i",p,"-f","f32le","-ac","2","-ar",str(SR),"-"],capture_output=True).stdout,np.float32).reshape(-1,2).copy()
def add(x,t,g=1.):
  i=int(t*SR);j=min(N,i+len(x))
  if i<N:mix[i:j]+=x[:j-i]*g
rms=lambda x:float(np.sqrt((x**2).mean()))
jt=J["jingle"];M=J["muzik"];m=load(f"/tmp/b3/{M['f']}",M["off"]);m*=.16/rms(m[:int(SR*40)]);t=np.arange(len(m))/SR
son=np.interp(t,[jt-1.4,jt+.5],[1,0])*np.clip(t/.35 if M["off"] else t/.05,0,1);add(m*son[:,None],0,{"v1":.95,"v2":1.05,"v3":.9}[V[:2]])
S={"mesaj":("/home/claude/kulis/src/ses/mesaj.mp3",.56),"perde":("/tmp/b3/perde.wav",.8),"isilti":("/tmp/b3/isilti.wav",.6),"parilti":("/tmp/b3/parilti.mp3",.9)}
for k,tt,g in J["sfx"]:
  if k not in S:continue
  x=load(S[k][0]);p=np.abs(x).max();x=x/max(p,1e-6)*(.75 if k!="mesaj" else p)
  if k!="mesaj":x=x[:int(SR*4.5)];x*=np.clip((len(x)-np.arange(len(x)))/SR/1.2,0,1)[:,None]
  add(x,tt,S[k][1]*g*(1 if k=="mesaj" else .6))
if J.get("metro"):
  a=load("/tmp/b3/metro.mp3");a*=.05/rms(a)
  for s,e in J["metro"]:
    x=a[int(SR*2):int(SR*(2+e-s))].copy();q=np.arange(len(x))/SR;x*=(np.clip(q/(.1 if s==0 else 1),0,1)*np.clip((e-s-q)/1.5,0,1))[:,None];add(x,s,1.0)
rng=np.random.default_rng(1)
for tt in J["keys"]:
  n=int(SR*.035);x=rng.standard_normal(n)*np.exp(-np.arange(n)/SR/.006);x=np.convolve(x,np.ones(6)/6,'same');add(np.stack([x,x],1).astype(np.float32)*.03*(.7+.6*rng.random()),tt)
add(load("/home/claude/kulis/pazarlama/ses/kulis-jingle.mp3"),jt,1.0)
q=np.arange(N)/SR;mix*=(np.clip(q/.05,0,1)*np.clip((DUR-q)/.8,0,1))[:,None];mix/=max(1e-6,np.abs(mix).max())/.9
wf.write(f"{D}/ham.wav",SR,(mix*32767).astype(np.int16));subprocess.run(["ffmpeg","-v","error","-y","-i",f"{D}/ham.wav","-af","loudnorm=I=-14:TP=-1.5:LRA=11","-ar","48000",f"{D}/ses.wav"],check=True);print("ses ok",V)
