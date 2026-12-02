import numpy as np, scipy.io.wavfile as wf, scipy.signal as sg
SR=44100; BPM=96; B=60/BPM; DUR=37.5+1.5
N=int(SR*DUR); L=np.zeros(N); R=np.zeros(N)
rng=np.random.default_rng(7)
def add(sig,t,pan=0.0,g=1.0):
    i=int(t*SR); j=min(N,i+len(sig)); s=sig[:j-i]*g
    L[i:j]+=s*(1-max(0,pan)); R[i:j]+=s*(1+min(0,pan))
def env(n,a=0.005,d=0.3,s=0.0,rel=0.2,hold=None):
    t=np.arange(n)/SR; e=np.minimum(1,t/a)*((1-s)*np.exp(-t/d)+s)
    if hold: e*=np.clip((hold+rel-t)/rel,0,1)
    return e
mid=lambda m:440*2**((m-69)/12)
def keys(m,dur,vel=.18):
    n=int(SR*(dur+.6)); t=np.arange(n)/SR; f=mid(m)
    x=np.sin(2*np.pi*f*t)+.35*np.sin(2*np.pi*2*f*t)*np.exp(-t/0.4)+.12*np.sin(2*np.pi*3*f*t)*np.exp(-t/0.2)
    x*= (1+.12*np.sin(2*np.pi*4.5*t)); return x*env(n,.008,1.2,.25,.35,dur)*vel
def kick():
    n=int(SR*.45);t=np.arange(n)/SR; f=48+90*np.exp(-t/0.035)
    return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/0.16)*.95
def snare():
    n=int(SR*.3);t=np.arange(n)/SR; x=rng.standard_normal(n); b,a=sg.butter(2,[1500/(SR/2),7000/(SR/2)],'band')
    return (sg.lfilter(b,a,x)*np.exp(-t/0.09)*.5+np.sin(2*np.pi*190*t)*np.exp(-t/0.05)*.25)
def hat(o=False):
    n=int(SR*(.25 if o else .06));t=np.arange(n)/SR; x=rng.standard_normal(n); b,a=sg.butter(2,8000/(SR/2),'high')
    return sg.lfilter(b,a,x)*np.exp(-t/(0.08 if o else 0.018))*.18
def bass(m,dur):
    n=int(SR*dur);t=np.arange(n)/SR; f=mid(m)
    return (np.sin(2*np.pi*f*t)+.2*np.sin(2*np.pi*2*f*t))*env(n,.01,.8,.5,.08,dur-0.08)*.32
def pluck(m,dur=.4,vel=.12):
    n=int(SR*(dur+.5));t=np.arange(n)/SR;f=mid(m)
    x=sg.sawtooth(2*np.pi*f*t)*.5+np.sin(2*np.pi*f*t); b,a=sg.butter(2,2800/(SR/2)); x=sg.lfilter(b,a,x)
    return x*env(n,.003,.22,0,.2,dur)*vel
# akorlar: Fm9 - Dbmaj7 - Abmaj7 - Eb6 (her biri 1 ölçü)
PROG=[[53,56,60,63,67],[49,53,56,60,63],[56,60,63,67,70],[51,55,58,60,63]]
BAS=[41,37,44,39]
bars=int(37.5/(4*B))+1
for bi in range(bars):
    t0=bi*4*B; ch=PROG[bi%4]
    if t0>=37.5: break
    for k,m in enumerate(ch): add(keys(m,4*B-.05,.10),t0+k*0.012,pan=(k-2)*.15)
    sect=0 if t0<5 else (2 if t0>=30 else 1)
    if sect>=1:
        for s in range(8):
            if s in (0,3) or (s==5 and bi%2): add(kick(),t0+s*B/2,g=.9)
        for s in (2,6): add(snare(),t0+s*B/2,g=.7)
        for s in range(8): add(hat(s%4==3),t0+s*B/2+ (0.03 if s%2 else 0),pan=.3)
        add(bass(BAS[bi%4],B*1.5),t0); add(bass(BAS[bi%4],B*1.4),t0+B*2.5); add(bass(BAS[bi%4]+7,B*.45),t0+B*3.5)
    if sect==2 or (sect==1 and bi%2==1):
        mel=[72,75,77,75,72,70,72,67] if bi%2 else [75,77,79,80,79,77,75,72]
        for s,m in enumerate(mel): add(pluck(m,.3,.10 if sect==1 else .14),t0+s*B/2,pan=-.25)
# giriş: yükselen nefes + ilk 5 sn hafif ses efekti (perde hışırtısı)
n=int(SR*5);t=np.arange(n)/SR;x=rng.standard_normal(n);b,a=sg.butter(2,[300/(SR/2),2500/(SR/2)],'band')
add(sg.lfilter(b,a,x)*np.minimum(1,t/4.5)*.05,0)
# 30. sn: geçiş vuruşu
n=int(SR*1.2);t=np.arange(n)/SR;x=rng.standard_normal(n);b,a=sg.butter(2,6000/(SR/2),'high')
add(sg.lfilter(b,a,x)*np.minimum(1,t/1.2)*.12,28.8); add(kick()*1.1,30.0); add(keys(41,3,.25)+0,30.0)
# son: 37.5'te kapanış akoru
for k,m in enumerate([53,56,60,63,68]): add(keys(m,1.2,.12),37.5+k*.02)
# basit reverb
ir=np.exp(-np.arange(int(SR*1.6))/SR/0.45)*rng.standard_normal(int(SR*1.6))*.02
L=L+sg.fftconvolve(L,ir)[:N]*.6; R=R+sg.fftconvolve(R,ir[::-1])[:N]*.6
st=np.stack([L,R],1)
# yumuşak sıkıştırma ve seviye
st=np.tanh(st*1.3)/1.3
fade=np.ones(N); fl=int(SR*1.2); fade[-fl:]=np.linspace(1,0,fl); st*=fade[:,None]
rms=np.sqrt(np.mean(st[int(SR*6):int(SR*30)]**2)); st*=10**(-14/20)/rms
st=np.clip(st,-.98,.98)
wf.write('muzik.wav',SR,(st*32767).astype(np.int16)); print('rms ok',DUR)
