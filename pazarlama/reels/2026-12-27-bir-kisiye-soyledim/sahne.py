import numpy as np,ctypes as C,cv2,os
from scipy.interpolate import PchipInterpolator as PC
from scipy.ndimage import gaussian_filter
D='/home/claude/is/sahne/';Lb=C.CDLL(D+'r.so');fp=np.ctypeslib.ndpointer(np.float32,flags='C')
W,H=1080,1920
F=np.load(D+'fizik.npz');T,SS,h,t,w,X,hit,yat=[F[k] for k in('T','S','h','t','w','X','hit','yat')]
# --- zaman: video sn → fizik sn. Her taş bir ölçü.
OL=[1.58,1.54,1.50,1.47,1.47,1.44,1.42,1.40];HV=[2.75]
for o in OL:HV.append(HV[-1]+o)
HV=np.array(HV);INIS=HV[-1]+3.75
dus=2.42 # telefon devrilmeye başlar
zam=PC([0,dus,*HV,INIS,INIS+3,60],[0,0,*hit[1:],yat[9]+.05,yat[9]+2.6,yat[9]+2.6+46])
def fizik(v):
    r=min(max(float(zam(v)),0),T[-1]);i=r/(T[1]-T[0]);a=min(int(i),len(T)-2);k=i-a;return SS[a]*(1-k)+SS[a+1]*k
# --- kamera
uk=PC([-1,0,1.7,HV[0],*(HV[1:]),INIS-.6,INIS+1.5,60],[-.36,-.33,-.12,.16,*(np.arange(1,9)+.0-.02),8.42,8.55,8.6])
def cam(v):
    u=float(uk(v));L=.15*1.8**u;x0=X[1]-.27*.9875*1.0
    a,b,c=1.45,.93,.50
    e=np.clip((v-(INIS-1.2))/3.2,0,1);e=e*e*(3-2*e);b+=.10*e
    p=np.array([x0+.9875*L-a*L,b*L,c*L]);yaw=np.radians(-12.0+3.5*e);pit=np.radians(-4.4+9.5*e)
    f=np.array([np.cos(yaw)*np.cos(pit),np.sin(pit),np.sin(yaw)*np.cos(pit)]);r=np.array([-np.sin(yaw),0,np.cos(yaw)]);up=np.cross(r,f)
    return p,r,up,f,L,u
lin=lambda s:[((int(s[i:i+2],16)/255)**2.2) for i in(1,3,5)]
KOL=['#111114','#FBF0DF','#FBE3C6','#FAD0A6','#F8B98A','#F59F72','#F0845D','#E8694B','#DB4F3C','#C83A2F']
INK=['#000000']+['#170B2C']*5+['#FFF3E4']*4
class Obj(C.Structure):_fields_=[(k,C.c_float) for k in 'cx cy cz s c ht hh hw rr bev'.split()]+[('col',C.c_float*3),('ink',C.c_float*3)]+[(k,C.c_float) for k in('ta','tel','lod')]+[('tex',C.c_int)]
class Sub(C.Structure):_fields_=[('p',C.c_float*3),('r',C.c_float*3),('u',C.c_float*3),('f',C.c_float*3)]+[(k,C.c_float) for k in('foc','lens','jx','jy','la')]+[('o',Obj*10)]
class Fr(C.Structure):_fields_=[('n',C.c_int),('sun',C.c_float*3),('fog',C.c_float),('L',C.c_float),('time',C.c_float),('nr',C.c_int),('rp',C.c_float*8*12)]
SUN=np.array([-.74,.30,.60]);SUN/=np.linalg.norm(SUN)
keep=[]
def yukle():
    def koy(i,im):
        for l in range(6):
            a=np.ascontiguousarray(im).copy();keep.append(a);Lb.tex(i,l,a.shape[1],a.shape[0],a.ctypes.data_as(C.c_void_p));im=cv2.resize(im,(max(4,im.shape[1]//2),max(4,im.shape[0]//2)),interpolation=cv2.INTER_AREA)
    for k in range(3):
        a=cv2.cvtColor(cv2.imread(D+f'tel{k}.png')[:,:,:3],cv2.COLOR_BGR2RGB);koy([0,10,11][k],np.dstack([a,np.full(a.shape[:2],255,np.uint8)]))
    for i in range(1,10):
        p=cv2.imread(D+f'pip{i}.png',0);y=cv2.imread(D+f'yaz{i}.png',0);koy(i,np.dstack([p,p,p,y]))
    sk=D+'gok.npy';w0,h0,a0,a1,e1=2600,1500,-1.35,1.0,1.45
    if not os.path.exists(sk):
        o=[np.zeros((h0,w0),np.float32) for _ in range(3)];s=SUN.astype(np.float32).copy();s[1]*=.75
        Lb.gokyap(w0,h0,C.c_float(a0),C.c_float(a1),C.c_float(e1),s.ctypes.data_as(C.c_void_p),*[q.ctypes.data_as(C.c_void_p) for q in o]);np.save(sk,np.array(o))
    o=np.load(sk);keep.append(o);Lb.sky(w0,h0,C.c_float(a0),C.c_float(a1),C.c_float(e1),*[o[k].ctypes.data_as(C.c_void_p) for k in range(3)])
    n=1024;rng=np.random.default_rng(4);q=np.zeros((n,n))
    fx=np.fft.fftfreq(n)[:,None]*n;fy=np.fft.fftfreq(n)[None]*n;fr=np.hypot(fx,fy);g=np.fft.ifft2(np.fft.fft2(rng.standard_normal((n,n)))*np.where((fr>5)&(fr<90),1/np.maximum(fr,1)**1.25,0)).real;g/=g.std()
    be=np.fft.ifft2(np.fft.fft2(rng.standard_normal((n,n)))*np.where((fr>2),1/np.maximum(fr,1)**1.0,0)*np.exp(-(fr/260)**2)).real;be/=be.std()
    dx=(np.roll(g,-1,1)-np.roll(g,1,1));dz=np.roll(g,-1,0)-np.roll(g,1,0);s=dx.std()
    a=np.dstack([g*.33,dx/s,dz/s,be*.4]).astype(np.float32).copy();keep.append(a);Lb.noise(n,a.ctypes.data_as(C.c_void_p))
yukle()
R2=lambda k:((.5+k*.7548776662)%1,(.5+k*.5698402910)%1)
SHUT=.5/30
def nesne(v,Lk,camp):
    s=fizik(v);out=[]
    for i in range(10):
        x,y,a=s[i];o=Obj();o.cx,o.cy,o.cz=x,y,0
        if i==0 and 1.62<v<dus:
            e=np.exp(-((v-1.86)/.15)**4);a+=.005*e*np.sin(v*190);o.cz=.0005*e*np.sin(v*230)
        o.s,o.c=np.sin(a),np.cos(a);o.ht,o.hh,o.hw=t[i]/2,h[i]/2,w[i]/2;o.rr=h[i]*(.062 if i==0 else .035);o.bev=(t[i]*.22 if i==0 else h[i]*.013)
        o.col[:]=lin(KOL[i]);o.ink[:]=lin(INK[i]);o.tel=1. if i==0 else 0.
        if i==0:o.ta=0;o.tex=0 if v<1.05 else (10 if v<1.66 else 11)
        else:
            b=HV[i-1]-(.75 if i>1 else .9);k=np.clip((v-b)/.35,0,1);o.ta=k*k*(3-2*k);o.tex=i
        d=max(1e-3,np.hypot(x-camp[0],y-camp[1]));px=h[i]/d*1507;o.lod=float(np.clip(np.floor(np.log2(2000/max(px,1))+.15),0,5));out.append(o)
    return out
def kare(v,n=None,y0=0,y1=H,olc=1):
    p0,_,_,_,L,u=cam(v);ma=np.clip(1-u/5.5,0,1)
    if n is None:n=int(round(10+12*ma))
    f=Fr();f.n=n;f.sun[:]=SUN;f.L=L;f.time=v
    f.fog=.30/(L**.80*30**.20)*.22
    nr=0
    for i in range(10):
        # suya değdiği an (video sn)
        vv=INIS if i==9 else (HV[i]+.5*OL[i] if i<8 else HV[8]+1.2)
        ya=float(zam(v))-float(zam(vv))
        if ya>0 and nr<12 and h[i]>L*.02:
            s=SS[-1][i];k=f.rp[nr];k[0]=float(X[i]);k[1]=float(X[i]+h[i]*(1.0 if i==9 else .93));k[2]=w[i]/2;k[3]=ya;k[4]=h[i];k[5]=1. if i==9 else .55;nr+=1
    f.nr=nr;S=(Sub*n)()
    for k in range(n):
        tt=v+(k+.5)/n*SHUT;p,r,up,fw,L2,_=cam(tt);q=S[k];q.p[:]=p;q.r[:]=r;q.u[:]=up;q.f[:]=fw
        q.foc=L*(2.15);q.lens=L*(.020*ma+.0015);j=R2(k);q.jx,q.jy=j[0],j[1];q.la=(k*.61803)%1
        for i,o in enumerate(nesne(tt,L,p)):q.o[i]=o
    rgb=np.zeros((H,W,3),np.float32);dep=np.zeros((H,W),np.float32)
    Lb.ciz(C.byref(f),S,W,H,rgb.ctypes.data_as(C.c_void_p),dep.ctypes.data_as(C.c_void_p),y0,y1)
    return rgb,dep
def yans(v,P): # dünya → ekran
    p,r,up,f,L,u=cam(v);q=P-p;z=q@f;z=np.where(np.abs(z)<1e-6,1e-6,z);return 540+1507*(q@r)/z,960-1507*(q@up)/z,z
def ton(x):
    x=np.maximum(x,0)*.86;x=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);x=np.clip(x,0,1)**(1/2.2);l=x@np.array([.3,.59,.11],np.float32);x=l[...,None]+(x-l[...,None])*1.14;return np.clip(x,0,1)
