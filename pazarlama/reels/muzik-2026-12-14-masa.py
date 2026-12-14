import numpy as np, scipy.io.wavfile as wf, scipy.signal as sg
SR=44100; BPM=120; B=60/BPM; BAR=4*B; END=14*BAR; DUR=END
N=int(SR*DUR); L=np.zeros(N); R=np.zeros(N); rng=np.random.default_rng(29)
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

# Am - F - C - G, enerjik; drop 6. saniyede (3. bar), sakin ara 18-22, yeniden drop 22-28
CH=[[57,60,64],[57,60,65],[55,60,64],[55,59,62]]; BS=[45,41,48,43]
MEL=[[81,0,79,76,0,76,79,0],[77,0,76,72,0,72,74,76],[76,0,79,0,84,0,83,79],[79,0,74,0,76,0,79,0]]
ARP=[[69,72,76,72],[69,72,77,72],[67,72,76,72],[67,71,74,71]]
def pluck(m,dur,g=.07):
    n=int(SR*(dur+.2));t=np.arange(n)/SR;f=mid(m);x=sg.square(2*np.pi*f*t,.25)*.4+np.sin(2*np.pi*f*t)
    b,a=sg.butter(2,3600/(SR/2));return sg.lfilter(b,a,x)*env(n,.002,.08,.0,.05,dur)*g
def chop(m,dur,g=.06):  # vokal benzeri kısa ses (iki formant)
    n=int(SR*(dur+.1));t=np.arange(n)/SR;x=saw(mid(m),t)
    y=sum(sg.lfilter(*sg.butter(2,[fc*.85/(SR/2),fc*1.15/(SR/2)],'band'),x)*w for fc,w in ((800,1),(1200,.7)))
    return y*env(n,.01,.12,.4,.06,dur)*g
def sect(bi):
    if bi<3: return 'intro'
    if 9<=bi<11: return 'ara'
    return 'drop'
for bi in range(14):
    t0=bi*BAR; s=sect(bi); ch=CH[bi%4]; cut={'intro':1200+bi*500,'ara':1500,'drop':4500}[s]
    for k in range(4):
        tb=t0+k*B
        if s=='drop' or (s=='intro' and k==0) or (s=='ara' and k==0): add(kick(),tb,g=1.05 if s=='drop' else .7)
        if s=='drop' and k in (1,3): add(clap(),tb,g=.9)
        if s=='drop': add(hat(True),tb+B/2,pan=.25); add(hat(False),tb+B/4,pan=-.2); add(hat(False),tb+3*B/4,pan=-.2)
        add(stab(ch,B*.3,cut,.07 if s!='drop' else .10),tb+B/2,pan=.1)
        if s=='drop': add(bass(BS[bi%4],B*.45),tb+B/2); add(bass(BS[bi%4]+12,B*.18,.15),tb+B*.75)
        if s=='ara': add(bass(BS[bi%4],B*.9,.22),tb)
    for k in range(8): add(pluck(ARP[bi%4][k%4]+12,B*.3,.045 if s!='drop' else .055),t0+k*B/2,pan=-.3 if k%2 else .3)
    if s=='drop':
        for k,m in enumerate(MEL[bi%4]):
            if m: add(lead(m,B*.45,.11),t0+k*B/2,pan=-.15)
        for k in (0,3,6): add(chop(ARP[bi%4][0]+12,B*.25),t0+k*B/2,pan=.2)
# build: 2. bar boyunca yükselen gürültü + davul hızlanması, drop öncesi
n=int(SR*BAR);t=np.arange(n)/SR;x=rng.standard_normal(n);b,a=sg.butter(2,[700/(SR/2),9000/(SR/2)],'band');add(sg.lfilter(b,a,x)*(t/t[-1])**2*.16,2*BAR)
for k in range(8): add(clap(),2*BAR+k*B/2,g=.25+k*.05)
n=int(SR*BAR);t=np.arange(n)/SR;x=rng.standard_normal(n);add(sg.lfilter(b,a,x)*(t/t[-1])**2*.14,10*BAR)
for k in range(8): add(clap(),10*BAR+k*B/2,g=.25+k*.05)
tt=np.arange(N)/SR; ph=(tt%B)/B; drop=((tt>=3*BAR)&(tt<9*BAR))|(tt>=11*BAR); pump=np.where(drop,0.55+0.45*np.minimum(1,ph/0.45),1)
L*=0.75+0.25*pump; R*=0.75+0.25*pump
ir=np.exp(-np.arange(int(SR*1.1))/SR/.3)*rng.standard_normal(int(SR*1.1))*.015
L=L+sg.fftconvolve(L,ir)[:N]*.5; R=R+sg.fftconvolve(R,ir[::-1])[:N]*.5
st=np.stack([L,R],1); st=np.tanh(st*1.4)/1.4
fl=int(SR*1.6); st[-fl:]*=np.linspace(1,0,fl)[:,None]**1.5
rms=np.sqrt(np.mean(st[int(SR*6):int(SR*26)]**2)); st*=10**(-13/20)/rms; st=np.clip(st,-.98,.98)
wf.write('muzik.wav',SR,(st*32767).astype(np.int16)); print('BAR',BAR,'END',END)
