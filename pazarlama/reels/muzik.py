import numpy as np, scipy.io.wavfile as wf, scipy.signal as sg
SR=44100; BPM=124; B=60/BPM; BAR=4*B; END=17*BAR; DUR=END+1.6
N=int(SR*DUR); L=np.zeros(N); R=np.zeros(N); rng=np.random.default_rng(3)
def add(sig,t,pan=0.0,g=1.0):
    i=int(t*SR)
    if i>=N: return
    j=min(N,i+len(sig)); s=sig[:j-i]*g; L[i:j]+=s*(1-max(0,pan)); R[i:j]+=s*(1+min(0,pan))
mid=lambda m:440*2**((m-69)/12)
def env(n,a,d,s,rel,hold):
    t=np.arange(n)/SR; e=np.minimum(1,t/a)*((1-s)*np.exp(-t/d)+s); return e*np.clip((hold+rel-t)/rel,0,1)
def kick():
    n=int(SR*.32);t=np.arange(n)/SR;f=50+110*np.exp(-t/.03);x=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/.13)
    return np.tanh(x*1.6)*.9
def clap():
    n=int(SR*.25);t=np.arange(n)/SR;x=rng.standard_normal(n);b,a=sg.butter(2,[900/(SR/2),5000/(SR/2)],'band');x=sg.lfilter(b,a,x)
    e=np.exp(-t/.07)*.8+sum(np.exp(-np.maximum(0,t-d)/.008)*(t>=d)*.5 for d in (0,.011,.022))
    return x*e*.55
def hat(op):
    n=int(SR*(.2 if op else .05));t=np.arange(n)/SR;x=rng.standard_normal(n);b,a=sg.butter(2,7500/(SR/2),'high')
    return sg.lfilter(b,a,x)*np.exp(-t/(.06 if op else .012))*(.22 if op else .13)
def saw(f,t): return sg.sawtooth(2*np.pi*f*t)
def stab(ch,dur,cut=2500,g=.11):
    n=int(SR*(dur+.15));t=np.arange(n)/SR;x=sum(saw(mid(m),t)+saw(mid(m)*1.006,t) for m in ch)/len(ch)
    b,a=sg.butter(2,cut/(SR/2));return sg.lfilter(b,a,x)*env(n,.004,.18,.25,.08,dur)*g
def bass(m,dur,g=.38):
    n=int(SR*dur);t=np.arange(n)/SR;x=np.sin(2*np.pi*mid(m)*t)+.35*saw(mid(m),t);b,a=sg.butter(2,900/(SR/2));x=sg.lfilter(b,a,x)
    return x*env(n,.004,.15,.6,.03,dur-.03)*g
def lead(m,dur,g=.12):
    n=int(SR*(dur+.25));t=np.arange(n)/SR;f=mid(m);x=np.sin(2*np.pi*f*t+1.2*np.sin(2*np.pi*f*2*t)*np.exp(-t/.15))
    return x*env(n,.003,.25,.3,.12,dur)*g
# Am - F - C - G
CH=[[57,60,64],[53,57,60],[52,55,60],[55,59,62]]; BS=[45,41,48,43]
MEL=[[76,0,74,76,0,79,0,76],[72,0,72,74,76,0,74,0],[72,0,74,0,76,79,0,81],[79,0,76,0,74,0,71,74]]
def sect(t):
    if t<2*BAR: return 'intro'
    if t<13*BAR-0.001: return 'groove'
    return 'drop'
for bi in range(17):
    t0=bi*BAR; s=sect(t0); ch=CH[bi%4]; cut=900+bi*120 if s=='intro' else (2200 if s=='groove' else 4200)
    if bi==16:  # final hit
        add(kick(),t0,g=1.1); add(stab(ch,1.2,4000,.16),t0); add(clap(),t0,g=.8); break
    for k in range(4):
        tb=t0+k*B
        if s!='intro' or k in (0,2): add(kick(),tb)
        if s!='intro' and k in (1,3): add(clap(),tb,g=.9)
        if s!='intro': add(hat(True),tb+B/2,pan=.25); add(hat(False),tb+B/4,pan=-.2); add(hat(False),tb+3*B/4,pan=-.2)
        # offbeat stabs
        add(stab(ch,B*.35,cut,.10 if s=='intro' else .12),tb+B/2,pan=.1)
        if s!='intro': add(bass(BS[bi%4],B*.45),tb+B/2); 
        if s=='drop': add(bass(BS[bi%4]+12,B*.2,.18),tb+B*.75)
    if s=='drop' or (s=='groove' and bi>=6):
        mel=MEL[bi%4]
        for k,m in enumerate(mel):
            if m: add(lead(m,B*.45,.13 if s=='drop' else .09),t0+k*B/2,pan=-.15)
# intro: "psst" fısıltı + vuruşlar (0 ve 1 bar), riser drop öncesi, geçiş süpürmeleri
n=int(SR*.6);t=np.arange(n)/SR;x=rng.standard_normal(n);b,a=sg.butter(2,[3000/(SR/2),9000/(SR/2)],'band');add(sg.lfilter(b,a,x)*np.minimum(1,t/.05)*np.exp(-t/.25)*.35,0.05)
add(kick()*1.1,0); add(stab(CH[0],.6,3000,.18),0)
for tt in (2*BAR,4*BAR,7*BAR,10*BAR):  # sahne geçişlerinde süpürme
    n=int(SR*.5);t=np.arange(n)/SR;x=rng.standard_normal(n);b,a=sg.butter(2,5000/(SR/2),'high');add(sg.lfilter(b,a,x)*np.minimum(1,t/.45)*(t<.5)*.12,tt-.5)
n=int(SR*2*BAR);t=np.arange(n)/SR;x=rng.standard_normal(n);b,a=sg.butter(2,[800/(SR/2),9000/(SR/2)],'band')
add(sg.lfilter(b,a,x)*(t/t[-1])**2*.22,11*BAR)   # riser
add(np.sin(2*np.pi*np.cumsum(200+1800*(t/t[-1])**2)/SR)*(t/t[-1])**2*.06,11*BAR)
# davul fill drop öncesi
for k in range(8): add(clap(),12*BAR+2*B+k*B/4,g=.35+k*.06)
# sidechain pompası (drop/groove'da)
tt=np.arange(N)/SR; ph=(tt%B)/B; pump=np.where(tt>2*BAR,0.55+0.45*np.minimum(1,ph/0.45),1)
# sadece pad/stab yerine tüm mix'e hafif uygula
L*=0.75+0.25*pump; R*=0.75+0.25*pump
ir=np.exp(-np.arange(int(SR*1.1))/SR/.3)*rng.standard_normal(int(SR*1.1))*.015
L=L+sg.fftconvolve(L,ir)[:N]*.5; R=R+sg.fftconvolve(R,ir[::-1])[:N]*.5
st=np.stack([L,R],1); st=np.tanh(st*1.4)/1.4
fl=int(SR*1.3); st[-fl:]*=np.linspace(1,0,fl)[:,None]
rms=np.sqrt(np.mean(st[int(SR*4):int(SR*31)]**2)); st*=10**(-12.5/20)/rms; st=np.clip(st,-.98,.98)
wf.write('muzik.wav',SR,(st*32767).astype(np.int16)); print('BAR',BAR,'END',END,'DUR',DUR)
