import sys,os;os.chdir('/home/claude/is/bahane');sys.path[:0]=['/home/claude/is/ortak','/home/claude/kulis/pazarlama/reels/2026-12-30-bahane']
from orkestra import *
from zaman import *
b=.45;o=Ork(SURE);r=np.random.default_rng(2)
N=lambda s:no(s)
def pz(ins,m,t,v=.6,g=.5,pan=0,d=.4):o.nota(ins,N(m),t,d,v,g,pan)
# giriş ve dört deneme: sinsi pizzicato (Re minör, kendi bestemiz)
BAS=[('d2','a2','d3','a2'),('d2','a2','d3','a2'),('g2','d3','bb2','d3'),('a2','e3','c#3','e3')]
MEL=[[(0,'a4'),(.75,'g#4'),(1,'a4'),(2,'f4'),(3,'d4')],[(0,'a4'),(.75,'g#4'),(1,'a4'),(2,'c5'),(3,'a4')],[(0,'bb4'),(.75,'a4'),(1,'bb4'),(2,'g4'),(3,'d4')],[(0,'a4'),(.5,'g4'),(1,'e4'),(2,'c#4'),(3,'e4')]]
def olcu(t,i,g=1,mel=True):
    B_=BAS[i%4]
    for q_,n in zip((0,1.5,2,3),B_):
        pz('ContrabassPizz' if q_==0 else 'CelloEnsPizz',n,t+q_*b,.62,.50*g,-.15)
    for q_ in(1,3):
        for n in{0:('f3','a3'),1:('f3','a3'),2:('g3','bb3'),3:('g3','a3')}[i%4]:pz('ViolaEnsPizz',n,t+q_*b,.4,.24*g,.2)
    if mel:
        for q_,n in MEL[i%4]:o.nota('ClarinetStac',N(n),t+q_*b,.20,.5,.30*g,.12);(i>3) and pz('ViolinEnsPizz',N(n)+12,t+q_*b,.45,.20*g,-.25)
for i,n in enumerate(('d3','f3','a3','d4','c#4','a3')):pz('CelloEnsPizz' if i<3 else 'ViolaEnsPizz',n,i*b,.55,.5);pz('Glockenspiel',N(n)+24,i*b,.35,.10,.3)
for i in range(8):olcu(2.7+i*4*b,i)
for i in range(4):# makinenin lafı: fagot
    t=2.7+3.6*i+2.05
    for j,n in enumerate(('d3','c#3')):o.nota('BassoonStac',N(n)-(i%2)*0,t+j*.17,.16,.75,.42,-.1)
# doğru top: müzik durur, titreme
for n,g in(('d3',.16),('a3',.14),('f4',.10)):o.nota('ViolaEnsTrem',N(n),17.2,5.2,.35,g,0,rel=.25)
for t in np.arange(17.2,22.4,.9):o.nota('Timpani',N('d2'),t,.5,.42,.36);o.nota('Timpani',N('d2'),t+.24,.5,.3,.22)
for j,n in enumerate(('d5','f5','a5','d6')):pz('Glockenspiel',n,19.5+j*.09,.4,.16,.2)
for n,g in(('e5',.10),('bb4',.10)):o.nota('ViolinEnsTrem',N(n),20.9,1.55,.45,g,.1,rel=.06)
for j,n in enumerate(('a4','g#4','g4','f4','e4','d4','c#4','a3')):pz('ViolaEnsPizz',n,22.52+j*.085,.6,.36)
o.nota('BassoonStac',N('d2'),23.35,.3,.8,.5)
# aceleyle "tabii gelirim"
for i in range(17):
    t=24.0+i*b/2;n=('d3','a3','f3','a3','e3','b3','g3','b3','f3','c4','a3','c4','g3','d4','b3','d4','a3')[i];pz('CelloEnsPizz',n,t,.6,.42);pz('ViolinEnsPizz',N(n)+24,t,.5,.20,.2)
# ödül: neşeli, Re majör
for i,(q_,n) in enumerate(((0,'d5'),(.5,'d5'),(1,'f#5'),(1.5,'a5'),(2.5,'f#5'),(3,'a5'),(3.5,'d6'),(5,'d6'))):
    t=27.9+q_*b;o.nota('ViolinEnsSpic',N(n),t,.2,.7,.30);pz('Glockenspiel',N(n)+0,t,.5,.13,.3);o.nota('FluteStac',N(n),t,.2,.6,.16,-.2)
for i,n in enumerate(('d3','a2','d3','a2','d3')):pz('ContrabassPizz',N(n)-12,27.9+i*b,.7,.5);[pz('ViolaEnsPizz',m,27.9+i*b+b/2,.5,.22) for m in('f#3','a3')]
for i,n in enumerate(('d3','a3','d4','f#4','a4','d5')):o.nota('Harp',N(n),30.35+i*.13,1.6,.42,.26)
M=Mix(SURE);M.muzik(o.cikar(),.085,[(0,1),(30.6,1),(31.6,.75),(32.6,0),(SURE,0)])
SR_=SR;T=lambda d:np.arange(int(d*SR))/SR
def motor(d,f0,f1):
    t=T(d);f=np.interp(t,[0,d],[f0,f1])*(1+.012*np.sin(2*np.pi*23*t));p=np.cumsum(f)/SR*2*np.pi;x=sum(np.sin(k*p)/k**1.3 for k in(1,2,3,5,7))+.5*r.standard_normal(len(t));x=bant(x,140,1500);e=np.clip(t/.05,0,1)*np.clip((d-t)/.06,0,1);return st(x*e)
def tik(f,d=.09,n=.6):
    t=T(d);return st((np.sin(2*np.pi*f*t)*.7+np.sin(2*np.pi*f*2.41*t)*.3+n*bant(r.standard_normal(len(t)),900,6000))*np.exp(-t/(d/5)))
def bip(f,d,g=1):t=T(d);x=np.sign(np.sin(2*np.pi*f*t))*.4+np.sin(2*np.pi*f*t)*.6;return st(sg.sosfilt(sg.butter(2,3200,fs=SR,output='sos'),x)*np.clip(t/.004,0,1)*np.clip((d-t)/.02,0,1)*g)
for e in OLAY:
    k,t=e[0],e[1]
    if k=='move':M.add(motor(e[2],150,165),t,.035)
    if k=='inis':M.add(motor(e[2],175,120),t,.040)
    if k=='cik':M.add(motor(e[2],125,190),t,.040)
    if k=='kavra':M.add(tik(1650,.08),t,.16);M.add(tik(720,.10),t+.03,.14)
    if k=='dus':M.add(tik(1250,.07),t,.10)
    if k=='tak':M.add(tik(430,.14,.9),t,.22);M.add(tik(520,.10,.9),t+.26,.12)
    if k=='tak2':M.add(tik(480,.10,.9),t,.14)
    if k=='laf':M.add(bip(311,.13),t,.055);M.add(bip(233,.22),t+.15,.055)
    if k=='kazan':
        for j,n in enumerate((74,78,81,86,81,86,90,93)):M.add(bip(440*2**((n-69)/12),.085),t+j*.075,.045)
        for j in range(9):M.add(tik(r.uniform(2300,4200),.16,.15),t+.55+j*.11+r.uniform(0,.05),.05)
for f,t in((2100,.12),(2900,.21),(1700,.62)):M.add(tik(f,.22,.12),t,.09)
for t,l in LED[1:]:
    if l.endswith('_1'):[M.add(bip(1250+60*j,.018),t+j*.032,.018) for j in range(5)]
j=load(JNG);M.m*=1;M.yaz('muz.wav',-15);print(len(j)/SR)
subprocess.run(['ffmpeg','-v','error','-y','-i','muz.wav','-i',JNG,'-filter_complex',f'[1:a]aresample=48000,adelay={int(JNG_T*1000)}|{int(JNG_T*1000)},volume=0.95[j];[0:a][j]amix=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=14[a]','-map','[a]','-ar','48000','ses.wav'],check=True)
