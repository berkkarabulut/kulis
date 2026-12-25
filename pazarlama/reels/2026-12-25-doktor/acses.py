# başa program açılışının sesini ekler: ses.wav -> ses2.wav
import subprocess,numpy as np,scipy.io.wavfile as wf
SR=48000;AC=1.8
L=lambda p,a=0,s=9:np.frombuffer(subprocess.run(["ffmpeg","-v","error","-ss",str(a),"-t",str(s),"-i",p,"-f","f32le","-ac","2","-ar",str(SR),"-"],capture_output=True).stdout,np.float32).reshape(-1,2).copy()
x=L('/tmp/r/ses.wav',0,99);o=np.zeros((int(AC*SR)+len(x),2),np.float32);o[int(AC*SR):]=x
def add(y,t,g):
  y=y/np.abs(y).max()*g;i=int(t*SR);j=min(len(o),i+len(y));o[i:j]+=y[:j-i]
c=L('/tmp/r/cizirti.mp3',.3,.42);q=np.arange(len(c))/SR;add(c*(np.clip(q/.01,0,1)*np.clip((.42-q)/.2,0,1))[:,None],0,.3)
g=L('/tmp/k2/ef-gerilim.opus');add(g*np.clip((2.0-np.arange(len(g))/SR)/.8,0,1)[:,None],.2,.62)
print(np.abs(o).max());wf.write('/tmp/r/ses2.wav',SR,(np.clip(o,-.84,.84)*32767).astype(np.int16))
