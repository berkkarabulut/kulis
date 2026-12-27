import subprocess,numpy as np,scipy.signal as sg,scipy.io.wavfile as wf
SR=48000
def load(p,ss=0,t=None):
  c=['ffmpeg','-v','error','-ss',str(ss)]+(['-t',str(t)] if t else [])+['-i',p,'-f','f32le','-ac','2','-ar',str(SR),'-'];return np.frombuffer(subprocess.run(c,capture_output=True).stdout,np.float32).reshape(-1,2).copy()
class Mix:
  def __init__(s,dur):s.N=int(SR*dur);s.dur=dur;s.m=np.zeros((s.N,2),np.float32);s.t=np.arange(s.N)/SR
  def add(s,x,t,g=1.):
    i=int(max(0,t)*SR);j=min(s.N,i+len(x));s.m[i:j]+=x[:j-i]*g
  def muzik(s,x,rms,env):
    n=min(len(x),s.N);y=np.zeros_like(s.m);y[:n]=x[:n];y*=np.interp(s.t,[a for a,_ in env],[b for _,b in env])[:,None].astype(np.float32);s.m+=y*(rms/np.sqrt((x[:n]**2).mean()))
  def yaz(s,out,I=-14):
    s.m*=np.clip((s.dur-s.t)/.5,0,1)[:,None];s.m/=np.abs(s.m).max()/.9;wf.write('ham.wav',SR,(s.m*32767).astype(np.int16));subprocess.run(['ffmpeg','-v','error','-y','-i','ham.wav','-af',f'loudnorm=I={I}:TP=-1.5:LRA=14','-ar','48000',out],check=True)
def bant(x,a,b,n=2):return sg.sosfilt(sg.butter(n,[a,b],'band',fs=SR,output='sos'),x,axis=0).astype(np.float32)
def st(y):return np.stack([y,y],1).astype(np.float32)
JNG='/home/claude/kulis/pazarlama/ses/kulis-jingle.mp3';U='/mnt/user-data/uploads/'
