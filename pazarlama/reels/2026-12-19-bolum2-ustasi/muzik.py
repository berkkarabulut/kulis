# Sakin gece müziği (telifsiz, kendi yapımımız). Kullanım: python3 muzik.py <stil> <süre_sn> <çıktı.wav>
# stiller: v1 = lofi piyano 78 BPM (Re minör), v2 = ambient gece 66 BPM (Fa majör, pad + çan), v3 = sıcak piyano 72 BPM (La♭ majör)
import sys,numpy as np,scipy.io.wavfile as wf,scipy.signal as sg
ST,DUR,OUT=sys.argv[1],float(sys.argv[2]),sys.argv[3]
SR=44100;N=int(SR*(DUR+2));L=np.zeros(N);R=np.zeros(N);rng=np.random.default_rng({"v1":7,"v2":11,"v3":5}[ST])
mid=lambda m:440*2**((m-69)/12)
def add(s,t,pan=0.,g=1.):
  i=int(t*SR)
  if i>=N or i<0:return
  j=min(N,i+len(s));x=s[:j-i]*g;L[i:j]+=x*(1-max(0,pan));R[i:j]+=x*(1+min(0,pan))
def piano(m,dur,g=.16):
  n=int(SR*(dur+1.2));t=np.arange(n)/SR;f=mid(m)
  x=sum(a*np.sin(2*np.pi*f*k*t)*np.exp(-t*(1.1+k*.9)) for k,a in [(1,1),(2,.45),(3,.18),(4,.08)])
  x*=np.minimum(1,t/.004)*np.clip((dur+1.2-t)/1.2,0,1);return x*g
def pad(ch,dur,g=.05):
  n=int(SR*dur);t=np.arange(n)/SR
  x=sum(np.sin(2*np.pi*mid(m)*t)+.5*np.sin(2*np.pi*mid(m)*1.004*t+1)+.3*np.sin(2*np.pi*mid(m+12)*.998*t) for m in ch)/len(ch)
  e=np.minimum(1,t/1.2)*np.minimum(1,(dur-t)/1.2);return x*e*g
def bell(m,g=.06):
  n=int(SR*3);t=np.arange(n)/SR;f=mid(m);x=np.sin(2*np.pi*f*t+2*np.sin(2*np.pi*f*3.5*t)*np.exp(-t*2))*np.exp(-t*1.4);return x*g
def kick(g=.5):
  n=int(SR*.3);t=np.arange(n)/SR;f=45+70*np.exp(-t/.04);return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/.14)*g
def snare(g=.09):
  n=int(SR*.22);t=np.arange(n)/SR;x=rng.standard_normal(n);b,a=sg.butter(2,[1200/(SR/2),6000/(SR/2)],'band');return sg.lfilter(b,a,x)*np.exp(-t/.06)*g
def hat(g=.035):
  n=int(SR*.05);t=np.arange(n)/SR;x=rng.standard_normal(n);b,a=sg.butter(2,8000/(SR/2),'high');return sg.lfilter(b,a,x)*np.exp(-t/.015)*g
def bass(m,dur,g=.22):
  n=int(SR*dur);t=np.arange(n)/SR;x=np.sin(2*np.pi*mid(m)*t)+.2*np.sin(2*np.pi*mid(m)*2*t);return x*np.minimum(1,t/.01)*np.clip((dur-t)/.08,0,1)*g
if ST=="v1":
  BPM=78;CH=[[62,65,69,72],[58,62,65,69],[55,58,62,65],[57,61,64,67]];BS=[38,34,31,33];drums=True;bells=False
elif ST=="v2":
  BPM=66;CH=[[53,57,60,64],[50,53,57,60],[46,50,53,57],[48,52,55,58]];BS=[29,26,22,24];drums=False;bells=True
else:
  BPM=72;CH=[[56,60,63,67],[53,56,60,63],[49,53,56,60],[51,55,58,62]];BS=[32,29,25,27];drums=True;bells=False
B=60/BPM;BAR=4*B;bars=int(DUR/BAR)+2
for k in range(bars):
  t0=k*BAR;ch=CH[k%4];sw=B*.08
  add(pad(ch,BAR+.6,.045 if ST!="v2" else .07),t0,0)
  add(bass(BS[k%4],BAR*.9),t0,0)
  # piyano: kırık akor, hafif swing
  pat=[0,1,2,3,2,1,2,3] if ST!="v2" else [0,2,3,2]
  st=B/2 if ST!="v2" else B
  for i,p in enumerate(pat):
    tt=t0+i*st+(sw if i%2 else 0)+rng.uniform(-.008,.008)
    add(piano(ch[p]+12,st*1.6,.10+.03*rng.random()),tt,(-.25 if i%2 else .25))
  if k%2==1:add(piano(ch[3]+24,B*2,.07),t0+B*2.5,.3)
  if bells and k%2==0:add(bell(ch[2]+24),t0+B*1.5,-.3);add(bell(ch[3]+24,.045),t0+B*3,.3)
  if drums and k>=2:
    for b4 in range(4):
      if b4 in(0,):add(kick(),t0+b4*B)
      if b4==2:add(kick(.35),t0+b4*B+B*.5)
      if b4 in(1,3):add(snare(),t0+b4*B)
      for h in range(2):add(hat(.03 if h else .04),t0+b4*B+h*B/2+(sw if h else 0),.4)
# plak cızırtısı
cr=rng.standard_normal(N)*.004;b,a=sg.butter(2,[1500/(SR/2),9000/(SR/2)],'band');cr=sg.lfilter(b,a,cr)
pops=(rng.random(N)<.00004)*rng.uniform(.05,.15,N);L+=cr+pops;R+=cr+pops
# yumuşak giriş/çıkış ve basit oda yankısı
def verb(x):
  y=x.copy()
  for d,g in [(.031,.25),(.047,.2),(.071,.15),(.113,.1)]:y[int(d*SR):]+=x[:-int(d*SR)]*g
  return y
L,R=verb(L),verb(R)
t=np.arange(N)/SR;env=np.minimum(1,t/1.5)*np.clip((DUR-t)/3.0,0,1);L*=env;R*=env
m=max(np.abs(L).max(),np.abs(R).max());st=np.stack([L,R],1)/m*.8
wf.write(OUT,SR,(st[:int(SR*DUR)]*32767).astype(np.int16));print("ok",OUT)
