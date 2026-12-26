# Müzik: Grieg, "Dağ Kralının Salonunda" (eser kamu malı), VSCO-2-CE (CC0) gerçek enstrüman kayıtlarıyla kendi icramız. Her taş = bir ölçü.
import numpy as np,json,subprocess,re,scipy.signal as sg,scipy.io.wavfile as wf,glob
SR=48000;OL=[1.58,1.54,1.50,1.47,1.47,1.44,1.42,1.40];HV=[2.75]
for o in OL:HV.append(HV[-1]+o)
INIS=HV[-1]+3.75;J=INIS+1.45;SURE=J+8.45;N=int(SR*SURE)
O='/home/claude/is/orkestra/';I=json.load(open(O+'ins.json'));cache={}
def yuk(p):
    if p not in cache:cache[p]=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True).stdout,np.float32).reshape(-1,2).copy()
    return cache[p]
NN={'c':0,'d':2,'e':4,'f':5,'g':7,'a':9,'b':11}
def no(s):
    try:return int(s)
    except:
        m=re.match(r'([a-gA-G])(#|b)?(-?\d)',s);return NN[m[1].lower()]+{'#':1,'b':-1,None:0}[m[2]]+12*(int(m[3])+1)
rr=np.random.default_rng(5);kuru=np.zeros((N+SR*4,2),np.float32);kur2=kuru.copy()
def nota(ins,m,t,dur,vel,g=1.,pan=0,islak=.3,rel=.12):
    R=[]
    for r in I[ins]:
        k=no(r.get('pitch_keycenter',r.get('key','60')));lo=no(r.get('lokey',r.get('key',str(k))));hi=no(r.get('hikey',r.get('key',str(k))));d=max(lo-m,m-hi,0);v=vel*127;dv=max(int(r.get('lovel',0))-v,v-int(r.get('hivel',127)),0);R.append((d*100+dv,rr.random(),k,r))
    R.sort(key=lambda x:x[:2]);_,_,k,r=R[0];x=yuk(O+'s/'+r['path'])
    pk=np.abs(x).max(1);b=int(np.argmax(pk>pk.max()*.06));x=x[max(0,b-int(.004*SR)):]
    m={'ClarinetStac':m+.5,'Timpani':m+(.3 if m<45 else -.6)}.get(ins,m);oran=2**((m-k)/12);n=int(min(len(x)/oran,(dur+rel*4)*SR));ix=np.arange(n)*oran;y=np.stack([np.interp(ix,np.arange(len(x)),x[:,c]) for c in(0,1)],1);y/=np.abs(y).max()+1e-9
    e=np.ones(n);q=int(dur*SR);
    if q<n:e[q:]=np.exp(-np.arange(n-q)/(rel*SR))
    y=y*e[:,None]*(.25+.75*vel)*g;y=y*np.array([min(1,1-pan),min(1,1+pan)]);i=int((t+rr.normal(0,.004))*SR);i=max(0,i);kuru[i:i+n]+=y;kur2[i:i+n]+=y*islak
B2=47 # si
TEM=[[(0,.5,0),(.5,.5,2),(1,.5,3),(1.5,.5,5),(2,.5,7),(2.5,.5,3),(3,1,7)],[(0,.5,6),(.5,.5,2),(1,1,6),(2,.5,5),(2.5,.5,1),(3,1,5)],
[(0,.5,0),(.5,.5,2),(1,.5,3),(1.5,.5,5),(2,.5,7),(2.5,.5,3),(3,.5,7),(3.5,.5,12)],[(0,.5,10),(.5,.5,7),(1,.5,3),(1.5,.5,7),(2,1.6,10)],
[(0,.5,7),(.5,.5,9),(1,.5,11),(1.5,.5,12),(2,.5,14),(2.5,.5,11),(3,1,14)],[(0,.5,15),(.5,.5,11),(1,1,15),(2,.5,14),(2.5,.5,11),(3,1,14)],
[(0,.5,7),(.5,.5,9),(1,.5,11),(1.5,.5,12),(2,.5,14),(2.5,.5,11),(3,1,14)],[(0,.5,15),(.5,.5,11),(1,1,15),(2,.5,14),(2.5,.5,14),(3,.5,14),(3.5,.5,14)]]
AK=[(0,[0,3,7]),(1,[1,5,8]),(0,[0,3,7]),(10,[2,5,10]),(7,[7,11,14]),(7,[7,11,14]),(7,[7,11,14]),(7,[7,11,14])]
for b in range(8):
    t0=HV[b];bt=OL[b]/4;k=b/7;v=.34+.60*k
    for a,d,p in TEM[b]:
        t=t0+a*bt;D=d*bt*.8;m=B2+p;ac=1.12 if a in(0,2) else 1
        nota('CelloEnsPizz',m,t,D+.3,min(1,v*ac),.55,.2);nota('BassoonStac',m,t,D,min(1,v*ac),.42*(1-.3*k),.1);nota('ContrabassPizz',m-12,t,D+.3,v,.35,.35)
        if b>=2:nota('ViolaEnsPizz',m+12,t,D+.3,v,.42,.1)
        if b>=3:nota('ClarinetStac',m+12,t,D,v,.26,-.05)
        if b>=4:nota('ViolinEnsSpic',m+24,t,D,v,.50,-.3);nota('ViolaEnsSpic',m+12,t,D,v,.40,.1);nota('OboeStac',m+24,t,D,v,.22,0)
        if b>=5:nota('CelloEnsSpic',m,t,D,v,.45,.2);nota('FluteStac',m+24,t,D,v,.24,-.1)
        if b>=6:nota('ViolinEnsSpic',m+36 if m+36<=100 else m+24,t,D,v,.42,-.35);nota('TromboneStac',m,t,D,v*.9,.34,.25)
    kok,ak=AK[b]
    for z in(0,2):
        nota('ContrabassPizz',B2-12+(kok if kok<6 else kok-12),t0+z*bt,.5,v,.55,.35)
        if b>=4:nota('Timpani',B2+(0 if b<4 else -5),t0+z*bt,.6,.35+.6*k,.40,.1,.4)
        if b>=6:nota('TubaStac',B2-12+(kok-12 if kok>5 else kok)+12,t0+z*bt,.3,v,.35,.2)
    for z in(1,3):
        for p in ak:
            nota('ViolaEnsPizz' if b<4 else 'FHornStac',B2+12+p-(12 if b>=4 else 0),t0+z*bt,.25,v*.8,.20 if b<4 else .24,-.15)
            if b>=6:nota('TrumpetStac',B2+12+p,t0+z*bt,.2,v*.9,.20,-.05)
def vurus(ad,m,t,g,vel=.9,rel=1.5,d=2,isl=.35):
    nota('GM-StylePerc',m,t,d,vel,g,0,isl,rel)
for b in(6,7):
    for z in(1,3):vurus('zil',49,HV[b]+z*OL[b]/4,.16+.05*(b-6),.6,.25,.35)
# H9: tutti vuruş, sonra sessizlik; davul tremolosu; iniş akoru
def akor(t,d,g,sus=False):
    for p in(-12,0,7,12):nota('CelloEnsSpic' if not sus else 'CelloEnsSusVib',B2+p if B2+p>=36 else B2,t,d,1,.5*g,.2,.4)
    for p in(12,15,19):nota('TromboneStac' if not sus else 'TromboneSus',B2+p-12,t,d,1,.36*g,.25,.4);nota('FHornStac' if not sus else 'FHornSus',B2+p,t,d,1,.32*g,-.2,.4);nota('TrumpetStac' if not sus else 'TrumpetSus',B2+p+12,t,d,1,.26*g,-.05,.4)
    for p in(24,27,31,36):nota('ViolinEnsSpic' if not sus else 'ViolinEnsSusVib',B2+p,t,d,1,.36*g,-.3,.4)
    nota('TubaStac' if not sus else 'TubaSus',B2-12,t,d,1,.45*g,.2,.4);nota('Timpani',B2,t,1.4,1,.7*g,.1,.5);vurus('zil',49,t,.34*g,.95,.5,1.2)
akor(HV[8],.22,1.0)
t=HV[8]+1.15
while t<INIS-.10:
    k=(t-HV[8]-1.15)/(INIS-HV[8]-1.25);nota('Timpani',B2-5,t,.25,.18+.75*k**1.5,.05+.36*k**2,.1,.4,.1);t+=.062
for i in range(14): # yaylılarda tırmanan tremolo
    pass
akor(INIS,1.1,1.25,True)
# salon yankısı
L=int(1.7*SR);tt=np.arange(L)/SR;ir=rr.standard_normal((L,2))*np.exp(-tt/.33)[:,None];ir=sg.sosfilt(sg.butter(2,[180,5200],'band',fs=SR,output='sos'),ir,axis=0);ir[:int(.018*SR)]=0;ir/=np.sqrt((ir**2).sum(0))
muz=kuru+np.stack([sg.fftconvolve(kur2[:,c],ir[:,c])[:len(kuru)] for c in(0,1)],1)*.55;muz=muz[:N]
ef=np.zeros((N+SR*30,2),np.float32)
def ekle(x,t,g):
    i=int(t*SR);
    if i<0:x=x[-i:];i=0
    ef[i:i+len(x)]+=x*g
def dos(p):return yuk(glob.glob('/mnt/user-data/uploads/Ses efektleri/'+p)[0])
def hiz(x,o):
    n=int(len(x)/o);return np.stack([np.interp(np.arange(n)*o,np.arange(len(x)),x[:,c]) for c in(0,1)],1).astype(np.float32)
def nrm(x):return x/(np.abs(x).max()+1e-9)
def bas(x,esik=.08):p=np.abs(x).max(1);return x[max(0,int(np.argmax(p>p.max()*esik))-60):]
P={r['path'].split('/')[-1]:r for r in I['GM-StylePerc']};json.dump({k:v.get('lokey',v.get('key')) for k,v in P.items()},open('perc.json','w'),indent=0)
def perc(m):
    c=[r for r in I['GM-StylePerc'] if no(r.get('lokey',r.get('key','0')))<=m<=no(r.get('hikey',r.get('key','0')))];c.sort(key=lambda r:-int(r.get('hivel',127)));return nrm(bas(yuk(O+'s/'+c[0]['path'])))
# taş tıkları: küçükten büyüğe kalınlaşıyor
odun=nrm(bas(yuk(O+'s/'+[r for r in I['Xylophone']][0]['path'])));tah=perc(76);bd=perc(36);tom=perc(65)
sos=lambda x,a,b:sg.sosfilt(sg.butter(2,[a,b],'band',fs=SR,output='sos'),x,axis=0).astype(np.float32)
bom=nrm(bas(dos('Deep_cinematic*')));bom2=nrm(bas(dos('Single_deep*')));dal=dos('Stormy*');gok=dos('Distant_roll*')
for i in range(1,10):
    k=(i-1)/8;t=HV[i-1];o=1.25*.80**(i-1);x=hiz(tah,o)[:int(1.2*SR)];ekle(x,t,.55-.10*k)
    n=int(.05*SR*(1+3*k));kl=sos(rr.standard_normal((n,2))*np.exp(-np.arange(n)/SR/(.006+.03*k))[:,None],max(60,900*(1-k)),6000*(1-.6*k)+400);ekle(nrm(kl),t,.16)
    if i>=3:ekle(hiz(tom,1.5-.9*k)[:SR],t,.18+.34*k)
    if i>=5:ekle(hiz(bd,1.2-.5*k)[:SR],t,.2+.4*k)
    if i>=7:ekle(bom[:int(2.5*SR)]*np.exp(-np.arange(int(2.5*SR))/SR/.7)[:,None],t,.18+.12*(i-7))
# telefon titreşimi (iki kısa)
n=int(.13*SR);q=np.arange(n)/SR
for s in(1.72,1.88):
    z=np.sign(np.sin(2*np.pi*172*q))*.5+np.sin(2*np.pi*344*q)*.4+rr.standard_normal(n)*.12;z=z*np.minimum(1,np.minimum(q/.012,(q[-1]-q)/.03));z=sg.sosfilt(sg.butter(2,[140,2600],'band',fs=SR,output='sos'),z);ekle(np.stack([z,z],1).astype(np.float32),s,.13)
# dev taş: gıcırtı, hava, su
gic=nrm(hiz(dos('Old_wooden*'),.55));m=int(2.9*SR);e=np.interp(np.arange(m)/m,[0,.35,.85,1],[0,.7,1,0]);ekle(gic[:m]*e[:,None],HV[8]+.75,.20)
m=int(1.5*SR);w_=sos(rr.standard_normal((m,2)),90,900);ekle(nrm(w_)*(np.linspace(0,1,m)**3)[:,None],INIS-1.5,.34)
ekle(bom[:6*SR],INIS,.95);ekle(bom2[:5*SR],INIS,.6);p=np.abs(dal).max(1);pk=int(np.argmax(sg.fftconvolve(p,np.ones(SR//2)/(SR//2),'same')));d=nrm(dal[max(0,pk-int(.25*SR)):][:int(6*SR)]);d=d*np.interp(np.arange(len(d))/SR,[0,.08,1.2,5.5,6],[.2,1,.75,.0,0])[:,None];ekle(d,INIS-.03,.75)
# ortam
rz=dos('Soft Wind*');rz=np.concatenate([rz[8*SR:28*SR],rz[8*SR:28*SR]]);rz=rz/np.sqrt((rz**2).mean());ne=dos('Calm_river*');ne=ne/np.sqrt((ne**2).mean());a=np.interp(np.arange(N)/SR,[0,.4,2.6,4,HV[8]+.4,HV[8]+1,INIS,J,J+2,SURE-.5,SURE],[1.6,2.4,2,.5,.35,1.1,.6,.7,.35,.25,0])[:,None]
or_=(rz[:N]*.014)*a
m0=np.sqrt((muz[int(HV[6]*SR):int(HV[8]*SR)]**2).mean());muz=muz/m0*.15
muz*=np.interp(np.arange(N)/SR,[0,J-.1,J+.9],[1,1,0])[:,None]
jn=yuk('/mnt/user-data/uploads/Kulis/Sesler/kulis-jingle-kisa.mp3');jj=np.zeros((N,2),np.float32);i=int(J*SR);q=min(len(jn),N-i);jj[i:i+q]=jn[:q]
ef=ef[:N]*np.interp(np.arange(N)/SR,[0,J+1.2,J+3],[1,1,0])[:,None]
mix=muz+ef*.80+or_+jj*.80
mix=np.tanh(mix*1.15)/1.15;mix/=np.abs(mix).max()/.92;wf.write('ham.wav',SR,(mix*32767).astype(np.int16))
subprocess.run('ffmpeg -v error -y -i ham.wav -af loudnorm=I=-14:TP=-1.2:LRA=16 -ar 48000 ses.wav'.split(),check=True)
r=lambda a,b,x:round(20*np.log10(np.sqrt((x[int(a*SR):int(b*SR)]**2).mean())+1e-9),1)
print('SURE',SURE,'INIS',INIS,'J',J);
for a,b in[(0,1.7),(1.7,2.1),(2.75,4.3),(5.9,7.3),(10,11.5),(13,14.5),(14.57,15),(15.2,16),(17,18.2),(18.3,19.2),(20,22),(22,25)]:print(a,b,'müzik',r(a,b,muz),'efekt',r(a,b,ef*.80),'jingle',r(a,b,jj*.8),'toplam',r(a,b,mix))
for ad,x in(('rüzgar',rz[:N]),('nehir',np.resize(ne,(N,2))),('muz',muz),('ef',ef)):
    a=np.abs(x[:int(.5*SR)]).max(1);print(ad,round(float(a.max()),3),int(a.argmax())/SR,round(float(np.abs(x).max()),2))
