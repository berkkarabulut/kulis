# Kulis Reels müzik üreticisi (telifsiz, numpy). Kullanım: python3 muzik_gen.py <stil> <süre_sn> <çıktı.wav> [tohum]
# stiller: lofi (piyano/EP, swing, plak cızırtısı), pop (parlak piyano + el çırpma), house (124 BPM pompalı),
#          ambient (pad + çan, yumuşak vuruş), garage (2-step, kaymalı davul, vokal benzeri kesik)
import sys, numpy as np, scipy.io.wavfile as wf, scipy.signal as sg
STIL=sys.argv[1]; SURE=float(sys.argv[2]); OUT=sys.argv[3]; SEED=int(sys.argv[4]) if len(sys.argv)>4 else 1
SR=44100; rng=np.random.default_rng(SEED)
BPM={'lofi':84,'pop':112,'house':124,'ambient':90,'garage':132}[STIL]; B=60/BPM; BAR=4*B
N=int(SR*SURE); L=np.zeros(N); R=np.zeros(N)
def add(sig,t,pan=0.0,g=1.0):
    i=int(t*SR)
    if i>=N or i<0: return
    j=min(N,i+len(sig)); s=sig[:j-i]*g; L[i:j]+=s*(1-max(0,pan)); R[i:j]+=s*(1+min(0,pan))
mid=lambda m:440*2**((m-69)/12)
def env(n,a,d,s,rel,hold):
    t=np.arange(n)/SR; e=np.minimum(1,t/max(a,1e-4))*((1-s)*np.exp(-t/d)+s); return e*np.clip((hold+rel-t)/rel,0,1)
def lp(x,f): b,a=sg.butter(2,min(f,SR/2-100)/(SR/2)); return sg.lfilter(b,a,x)
def hp(x,f): b,a=sg.butter(2,f/(SR/2),'high'); return sg.lfilter(b,a,x)
def bp(x,f1,f2): b,a=sg.butter(2,[f1/(SR/2),f2/(SR/2)],'band'); return sg.lfilter(b,a,x)
def kick(soft=False):
    n=int(SR*.35);t=np.arange(n)/SR;f=48+(70 if soft else 120)*np.exp(-t/.03);x=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/(.18 if soft else .13))
    return np.tanh(x*(1.2 if soft else 1.7))*.9
def snare(soft=False):
    n=int(SR*.25);t=np.arange(n)/SR;x=bp(rng.standard_normal(n),1200,7000)*np.exp(-t/(.09 if soft else .06))*.5+np.sin(2*np.pi*190*t)*np.exp(-t/.05)*.35
    return lp(x,4500) if soft else x
def clap():
    n=int(SR*.25);t=np.arange(n)/SR;x=bp(rng.standard_normal(n),900,5000)
    e=np.exp(-t/.07)*.8+sum(np.exp(-np.maximum(0,t-d)/.008)*(t>=d)*.5 for d in (0,.011,.022)); return x*e*.55
def hat(op=False,g=1):
    n=int(SR*(.2 if op else .05));t=np.arange(n)/SR;return hp(rng.standard_normal(n),7500)*np.exp(-t/(.06 if op else .012))*(.2 if op else .12)*g
def shaker():
    n=int(SR*.09);t=np.arange(n)/SR;return bp(rng.standard_normal(n),5000,11000)*np.minimum(1,t/.02)*np.exp(-t/.03)*.12
def rim():
    n=int(SR*.08);t=np.arange(n)/SR;return (np.sin(2*np.pi*1700*t)+bp(rng.standard_normal(n),2000,6000)*.5)*np.exp(-t/.012)*.25
def ep(m,dur,g=.1):  # elektrik piyano (FM)
    n=int(SR*(dur+.6));t=np.arange(n)/SR;f=mid(m);x=np.sin(2*np.pi*f*t+ (1.6*np.exp(-t/.4))*np.sin(2*np.pi*f*t))+.25*np.sin(2*np.pi*2*f*t)*np.exp(-t/.2)
    return x*env(n,.004,.8,.25,.35,dur)*g
def piano(m,dur,g=.1):
    n=int(SR*(dur+.8));t=np.arange(n)/SR;f=mid(m);x=sum(np.sin(2*np.pi*f*k*t)*np.exp(-t*(1.5+k*1.2))/k**1.3 for k in range(1,7))
    return lp(x,5000)*env(n,.002,1.2,.0,.4,dur)*g
def pad(ch,dur,g=.05):
    n=int(SR*(dur+.8));t=np.arange(n)/SR;x=sum(sg.sawtooth(2*np.pi*mid(m)*d*t) for m in ch for d in (1,1.004,.996))/(3*len(ch))
    return lp(x,1400)*env(n,.6,1,1,.8,dur)*g
def bell(m,dur,g=.06):
    n=int(SR*(dur+1.5));t=np.arange(n)/SR;f=mid(m);x=np.sin(2*np.pi*f*t+2*np.exp(-t/.5)*np.sin(2*np.pi*f*3.5*t))
    return x*np.exp(-t/1.1)*np.minimum(1,t/.003)*g
def bass(m,dur,g=.35,parlak=False):
    n=int(SR*dur);t=np.arange(n)/SR;x=np.sin(2*np.pi*mid(m)*t)+(.4*sg.sawtooth(2*np.pi*mid(m)*t) if parlak else 0)
    return lp(x,900)*env(n,.005,.2,.7,.04,max(.01,dur-.04))*g
def pluck(m,dur,g=.07):
    n=int(SR*(dur+.25));t=np.arange(n)/SR;f=mid(m);x=sg.square(2*np.pi*f*t,.3)*.4+np.sin(2*np.pi*f*t)
    return lp(x,3500)*env(n,.002,.12,.0,.06,dur)*g
def stab(ch,dur,cut=2500,g=.1):
    n=int(SR*(dur+.15));t=np.arange(n)/SR;x=sum(sg.sawtooth(2*np.pi*mid(m)*t)+sg.sawtooth(2*np.pi*mid(m)*1.006*t) for m in ch)/len(ch)
    return lp(x,cut)*env(n,.004,.18,.25,.08,dur)*g
def chop(m,dur,g=.07):
    n=int(SR*(dur+.1));t=np.arange(n)/SR;x=sg.sawtooth(2*np.pi*mid(m)*t)*(1+.3*np.sin(2*np.pi*5.5*t))
    y=bp(x,700,1000)+bp(x,1100,1500)*.7+bp(x,2400,2900)*.3; return y*env(n,.01,.12,.45,.06,dur)*g
PROG={'lofi':[[50,53,57,60],[55,59,62,65],[48,52,55,59],[57,60,64,67]],   # Dm9-G7-Cmaj7-Am7
      'pop':[[48,52,55],[55,59,62],[57,60,64],[53,57,60]],                 # C-G-Am-F
      'house':[[57,60,64],[53,57,60],[48,52,55],[55,59,62]],
      'ambient':[[52,55,59,62],[48,52,55,59],[50,53,57,60],[55,59,62,66]],
      'garage':[[56,60,63],[53,56,60],[51,55,58],[49,53,56]]}[STIL]
BAS=[c[0]-12 for c in PROG]
nb=int(np.ceil(SURE/BAR))
MEL_SC={'lofi':[62,64,65,67,69,72,74],'pop':[72,74,76,79,81,84],'house':[69,72,74,76,79,81],'ambient':[71,74,76,78,79,83],'garage':[68,70,72,75,77,80]}[STIL]
motif=[MEL_SC[i] for i in rng.integers(0,len(MEL_SC),8)]; motif2=[MEL_SC[i] for i in rng.integers(0,len(MEL_SC),8)]
for bi in range(nb):
    t0=bi*BAR; ch=PROG[bi%4]; son=bi>=nb-1; giris=bi<2
    if STIL=='lofi':
        sw=B*.18
        add(sum([ep(m,BAR*.9,.06) for m in ch]),t0)
        for k in range(4):
            tb=t0+k*B
            if not giris or k==0: add(kick(True),tb if k!=2 else tb+B/2,g=.8 if k in (0,2) else 0)
            if not giris and k in (1,3): add(snare(True),tb,g=.6)
            for h in (0,1): add(hat(False,.8),tb+h*B/2+(sw if h else 0),pan=.2)
            add(bass(BAS[bi%4],B*.9,.25),tb) if k in (0,2) and not giris else None
        if not giris and bi%2==1:
            for k,m in enumerate(motif):
                if k%2==0: add(piano(m,B*.9,.07),t0+k*B/2+(sw if k%2 else 0),pan=-.2)
    elif STIL=='pop':
        for k in range(4):
            tb=t0+k*B
            add(sum(piano(m,B*.45,.05) for m in ch),tb+(B/2 if k%2 else 0)) if True else None
            if not giris: add(kick(),tb,g=.9)
            if not giris and k in (1,3): add(clap(),tb,g=.8);
            if not giris: add(hat(False),tb+B/2,pan=.25); add(shaker(),tb+B/4,pan=-.3); add(shaker(),tb+3*B/4,pan=-.3)
            if not giris: add(bass(BAS[bi%4],B*.45,.32),tb); add(bass(BAS[bi%4],B*.3,.25),tb+B*.75)
        if bi>=2:
            mm=motif if bi%2==0 else motif2
            for k,m in enumerate(mm): add(pluck(m,B*.4,.075),t0+k*B/2,pan=-.15)
    elif STIL=='house':
        for k in range(4):
            tb=t0+k*B
            if not giris or k in (0,2): add(kick(),tb)
            if not giris and k in (1,3): add(clap(),tb,g=.85)
            if not giris: add(hat(True),tb+B/2,pan=.25); add(hat(False),tb+B/4,pan=-.2); add(hat(False),tb+3*B/4,pan=-.2)
            add(stab(ch,B*.35,1200+min(bi,6)*500,.1),tb+B/2,pan=.1)
            if not giris: add(bass(BAS[bi%4]+12,B*.45,.36,True),tb+B/2)
        if bi>=4:
            for k,m in enumerate(motif):
                if k%3!=2: add(chop(m,B*.35,.07),t0+k*B/2,pan=.15)
    elif STIL=='ambient':
        add(pad(ch,BAR,.055),t0)
        for k in range(4):
            tb=t0+k*B
            if not giris and k==0: add(kick(True),tb,g=.7)
            if not giris and k==2: add(snare(True),tb,g=.35)
            if not giris: add(shaker(),tb+B/2,pan=.3)
        for k,m in enumerate(motif):
            if (k+bi)%3==0: add(bell(m+12 if k%2 else m,B,.05),t0+k*B/2,pan=-.3 if k%2 else .3)
        if not giris: add(bass(BAS[bi%4],BAR*.95,.22),t0)
    elif STIL=='garage':
        pat=[0,0,1,0,0,0,0,1, 0,0,1,0,0,1,0,0]  # 2-step kick
        for s16 in range(16):
            tb=t0+s16*B/4+(B/4*.12 if s16%2 else 0)
            if pat[s16] and not giris: add(kick(),tb)
            if s16 in (4,12) and not giris: add(snare(),tb,g=.6); add(clap(),tb,g=.4)
            if s16%2==0: add(hat(False,.9),tb,pan=.25)
            if s16%4==3: add(rim(),tb,pan=-.25)
        add(stab(ch,B*.6,2600,.08),t0+B*1.5); add(stab(ch,B*.6,2600,.08),t0+B*3.5)
        if not giris:
            add(bass(BAS[bi%4],B*.7,.34,True),t0); add(bass(BAS[bi%4],B*.5,.3,True),t0+B*2.5)
            for k,m in enumerate(motif):
                if k in (0,3,5,6): add(chop(m,B*.3,.075),t0+k*B/2,pan=.15)
# giriş sonrası hafif süpürme ve sondaki yumuşak kapanış
n=int(SR*BAR*.9);t=np.arange(n)/SR;add(bp(rng.standard_normal(n),900,8000)*(t/t[-1])**2*.08,2*BAR-BAR*.9)
if STIL=='lofi':  # plak cızırtısı
    cr=np.zeros(N);idx=rng.integers(0,N,int(SURE*30));cr[idx]=rng.uniform(.2,.6,len(idx))*rng.choice([-1,1],len(idx));cr=hp(cr,2000)*.08+lp(rng.standard_normal(N),3000)*.006
    L+=cr;R+=cr
if STIL in ('house','garage','pop'):
    tt=np.arange(N)/SR;ph=(tt%B)/B;pump=np.where(tt>2*BAR,0.6+0.4*np.minimum(1,ph/0.45),1);L*=0.78+0.22*pump;R*=0.78+0.22*pump
ir=np.exp(-np.arange(int(SR*1.4))/SR/(.45 if STIL in ('ambient','lofi') else .3))*rng.standard_normal(int(SR*1.4))*.015
L=L+sg.fftconvolve(L,ir)[:N]*.55;R=R+sg.fftconvolve(R,ir[::-1])[:N]*.55
st=np.stack([L,R],1);st=np.tanh(st*1.3)/1.3
fl=int(SR*1.6);st[-fl:]*=np.linspace(1,0,fl)[:,None]**1.5
fi=int(SR*.05);st[:fi]*=np.linspace(0,1,fi)[:,None]
a0,a1=int(SR*min(4,SURE*.2)),int(SR*SURE*.9);rms=np.sqrt(np.mean(st[a0:a1]**2))
st*=10**((-15 if STIL in ('lofi','ambient') else -13)/20)/rms;st=np.clip(st,-.98,.98)
wf.write(OUT,SR,(st*32767).astype(np.int16));print(STIL,BPM,'BAR',round(BAR,3))
