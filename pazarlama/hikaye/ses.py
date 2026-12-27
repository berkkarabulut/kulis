# Hikâye müziği: her video için ayrı akor/ezgi (kendi bestemiz), sitenin mesaj sesi, hafif tuş ve dokunma sesi, sonda Kulis jingle'ı ("Kuuulis" kısmı)
import json,sys,subprocess,numpy as np,scipy.io.wavfile as wf,scipy.signal as sg
ad=sys.argv[1];K="/home/claude/kulis/";J=json.load(open(f"/tmp/v/{ad}/t.json"));SR=48000;T=J["dur"];D=T+4.3;N=int(SR*D);m=np.zeros((N,2));r=np.random.default_rng(len(ad))
def yuk(p,a=0):return np.frombuffer(subprocess.run(["ffmpeg","-v","error","-ss",str(a),"-i",p,"-f","f32le","-ac","2","-ar",str(SR),"-"],capture_output=True).stdout,np.float32).reshape(-1,2).astype(float)
def ek(B,x,t,g=1,pan=0):
    i=int(t*SR);
    if x.ndim==1:x=np.stack([x*(1-max(0,pan)),x*(1+min(0,pan))],1)
    j=min(len(B),i+len(x))
    if 0<=i<j:B[i:j]+=x[:j-i]*g
f=lambda n:440*2**((n-69)/12)
def ep(n,s):# yumuşak elektro piyano
    t=np.arange(int(SR*(s+1.4)))/SR;F=f(n);x=np.sin(2*np.pi*F*t+1.1*np.exp(-t/.35)*np.sin(2*np.pi*F*t))+.18*np.exp(-t/.09)*np.sin(2*np.pi*F*7*t)
    return x*np.minimum(1,t/.006)*np.exp(-t/1.5)*np.clip((s+1.4-t)/.9,0,1)
def ped(n,s):
    t=np.arange(int(SR*(s+1.2)))/SR;x=sum(np.sin(2*np.pi*f(n)*d*t+p) for d,p in((1,0),(1.003,1),(.997,2)))/3;return x*np.clip(t/.9,0,1)*np.clip((s+1.2-t)/1.2,0,1)
def bas(n,s):
    t=np.arange(int(SR*s))/SR;return np.tanh(1.4*np.sin(2*np.pi*f(n)*t))*np.minimum(1,t/.01)*np.exp(-t/1.1)*np.clip((s-t)/.08,0,1)
S={"itiraf":(84,[(57,[64,67,71,72]),(53,[60,64,69,72]),(48,[60,64,67,74]),(55,[59,62,67,74])],[76,None,72,74,None,71,72,None]),
"eslesme":(92,[(53,[60,65,69,72]),(50,[60,65,69,74]),(46,[58,62,65,69]),(48,[58,64,67,72])],[81,79,None,77,None,74,77,None]),
"perde":(74,[(50,[57,62,65,69]),(46,[58,62,65,69]),(53,[57,60,65,69]),(48,[55,60,64,70])],[77,None,None,74,76,None,72,None]),
"oyun":(104,[(48,[60,64,67,71]),(45,[60,64,67,69]),(53,[60,64,65,69]),(55,[59,62,65,69])],[79,76,None,79,81,None,76,74]),
"bildirim":(88,[(52,[59,64,67,71]),(48,[60,64,67,71]),(55,[59,62,67,71]),(50,[57,62,66,69])],[83,None,79,78,None,76,74,None])}
bpm,A,E=S[ad];b=60/bpm;M=np.zeros((N,2));i=0;t=0
while t<T+.5:
    B,C=A[i%4]
    for n in C: ek(M,ped(n,b*4),t,.030)
    for q,n in enumerate(C): ek(M,ep(n,b*1.6),t+q*.018,.085,(q-1.5)*.2)
    for q,n in enumerate(C[1:]): ek(M,ep(n,b),t+b*2.5+q*.012,.045,(q-1)*.25)
    ek(M,bas(B-12,b*1.9),t,.20);ek(M,bas(B-12,b*.9),t+b*2.5,.13)
    if i>0:
        for q,n in enumerate(E):
            if n and (q+i)%5!=4: ek(M,ep(n+(0 if i%2 else -12 if q>5 else 0),b*.6),t+q*b/2,.055,.3 if q%2 else -.3)
    if ad!="perde":
        for q in range(8):
            h=r.standard_normal(int(SR*.05))*np.exp(-np.arange(int(SR*.05))/SR/.012);h=sg.lfilter(*sg.butter(2,7000/(SR/2),'high'),h);ek(M,h,t+q*b/2+(.02 if q%2 else 0),.022 if q%2 else .012,.2)
        for q in(0,2.5):
            k=np.arange(int(SR*.25))/SR;ek(M,np.sin(2*np.pi*(48*k+3.2*(1-np.exp(-k/.03))))*np.exp(-k/.09),t+q*b,.26)
    t+=b*4;i+=1
ir=r.standard_normal((int(SR*1.6),2))*np.exp(-np.arange(int(SR*1.6))/SR/.38)[:,None];ir/=np.sqrt((ir**2).sum(0));w=np.stack([sg.fftconvolve(M[:,c],ir[:,c])[:N] for c in(0,1)],1);M+=.28*w
tt=np.arange(N)/SR;M*=(np.clip(tt/.25,0,1)*np.interp(tt,[T-1.1,T+.1],[1,0]))[:,None];M*=.10/np.sqrt((M[:int(SR*T)]**2).mean());m+=M
ms=yuk(K+"src/ses/mesaj.mp3")
for x in J["key"]:
    if x<0: ek(m,ms,-x,.55/np.abs(ms).max())
    else:
        n=int(SR*.03);h=np.convolve(r.standard_normal(n)*np.exp(-np.arange(n)/SR/.005),np.ones(7)/7,'same');ek(m,h,x,.05*(.7+.6*r.random()))
for x in J["tap"]:
    if len(x)==3: n=int(SR*.06);q=np.arange(n)/SR;ek(m,np.sin(2*np.pi*(210*q-900*q*q))*np.exp(-q/.012),x[0]+.03,.16)
j=yuk(K+"pazarlama/ses/kulis-jingle.mp3",1.15)[:int(SR*4.8)];q=np.arange(len(j))/SR;j*=(np.clip(q/.12,0,1)*np.clip((4.75-q)/1.1,0,1))[:,None];ek(m,j,T-.5,.62)
m*=np.clip((D-tt)/.3,0,1)[:,None];m*=.9/np.abs(m).max();wf.write(f"/tmp/v/{ad}/ham.wav",SR,(m*32767).astype(np.int16))
subprocess.run(["ffmpeg","-v","error","-y","-i",f"/tmp/v/{ad}/ham.wav","-af","loudnorm=I=-15:TP=-1.5:LRA=11","-ar","48000",f"/tmp/v/{ad}/ses.wav"],check=True)
