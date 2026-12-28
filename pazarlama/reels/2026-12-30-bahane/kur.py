import sys,cv2,numpy as np,subprocess,os,glob
from zaman import *
O='/home/claude/is/bahane/';q=1.5;W,H=1620,2880;cv2.setNumThreads(1)
def rd(n):return cv2.imread(O+n+'.png',cv2.IMREAD_UNCHANGED)
def hazir(im):# önceden çarpılmış alfa
    a=im[...,3:]/255.;return (im[...,:3]*a).astype(np.float32),(1-a).astype(np.float32)
bg=rd('bg')[...,:3].astype(np.float32);_r=np.s_[int(545*q):int(1268*q),int(100*q):int(980*q)];_b=cv2.GaussianBlur(bg[_r],(0,0),2.6);_g=np.linspace(.95,.50,_b.shape[0],dtype=np.float32)[:,None,None];bg[_r]=_b*_g;fc,fa=hazir(rd('fg'));fa3=np.repeat(fa,3,2)
BL=[rd(f'ball{i}') for i in range(6)];CL=[hazir(rd(f'claw{i}')) for i in range(8)];CB=[hazir(rd(f'claw{10+i}')) for i in range(8)];JY=[hazir(rd(f'joy{i}')) for i in range(5)]
LD={k:hazir(rd('led'+k)) for _,k in LED};LG={}
for k in LD:
    c=LD[k][0];LG[k]=cv2.GaussianBlur(cv2.copyMakeBorder(c,60,60,60,60,cv2.BORDER_CONSTANT),(0,0),16)*1.0
SN=[hazir(rd(f'son{i}')) for i in(1,2,3)]
def koy(im,sp,x,y,g=1.):
    c,a=sp;h,w=c.shape[:2];x0,y0=int(round(x-w/2)),int(round(y-h/2));X0,Y0,X1,Y1=max(0,x0),max(0,y0),min(W,x0+w),min(H,y0+h)
    if X1<=X0 or Y1<=Y0:return
    s=np.s_[Y0-y0:Y1-y0,X0-x0:X1-x0];r=im[Y0:Y1,X0:X1]
    if g==1.:r*=a[s];r+=c[s]
    else:r*=1-g*(1-a[s]);r+=c[s]*g
def ekle(im,c,x,y,g=1.):
    h,w=c.shape[:2];x0,y0=int(round(x-w/2)),int(round(y-h/2));X0,Y0,X1,Y1=max(0,x0),max(0,y0),min(W,x0+w),min(H,y0+h)
    if X1>X0 and Y1>Y0:im[Y0:Y1,X0:X1]+=c[Y0-y0:Y1-y0,X0-x0:X1-x0]*g
def isik(r,col):
    n=int(r*2);yy,xx=np.mgrid[-n:n+1,-n:n+1]/r;d=np.sqrt(xx**2+yy**2);g=np.clip(1-d,0,1)**.4*(d<.42)*1.2+np.exp(-d*d*2.6)*.55*np.clip(2-d,0,1);return (g[...,None]*np.array(col[::-1],np.float32)*255).astype(np.float32)
AM=[]
for i in range(15):AM+=[(62+i*956/14,62),(62+i*956/14,278)]
for i in(1,2):AM+=[(62,62+i*72),(1018,62+i*72)]
AMs=isik(19,(1,.72,.36));AMk=isik(19,(.20,.10,.06))
yy,xx=np.mgrid[0:200,0:300];GL=np.exp(-(((xx-150)/80.)**2+((yy-100)/42.)**2)*1.6)[...,None].astype(np.float32);GOL=(np.zeros((200,300,3),np.float32),1-.62*GL)
def kare(t):
    im=bg.copy();x,y,a=pence(t)
    P={k:top(k,t) for k in range(6)}
    def tk(k):
        X,Y,D,_=P[k];b=BL[k]
        if D%360:b=cv2.warpAffine(b,cv2.getRotationMatrix2D((180,180),-D,1),(360,360),flags=cv2.INTER_LINEAR)
        koy(im,hazir(b),X*q,Y*q)
    tut=[k for k in range(6) if abs(P[k][0]-x)<2 and abs(P[k][1]-(y+BO))<2 and a<4 and P[k][3]==0 and y<TOP[k][1]-BO-1]
    for k in(1,3,5,0,2,4):
        if k not in tut and P[k][3]==0:
            if abs(P[k][1]-TOP[k][1])<60:koy(im,GOL,P[k][0]*q,(P[k][1]+88)*q)
            tk(k)
    # tel
    cx=int(x*q);y1=int((y-85)*q);v=np.array([70,150,235,190,120,60],np.float32).repeat(2)[:,None]*np.array([.92,.95,1]);im[int(548*q):y1,cx-6:cx+6]=v
    ci=int(np.clip(round(a),0,7));koy(im,CB[ci],x*q,(y+65)*q)
    for k in tut:tk(k)
    koy(im,CL[ci],x*q,(y+65)*q)
    if P[5][3]==1 or P[5][3]==2:tk(5)
    if 19.2<t<20.8:
        r=np.random.default_rng(3)
        for j in range(16):
            u=(t-19.2)*r.uniform(.6,1.1);an=r.uniform(0,6.28);R=(30+150*np.sqrt(u))*r.uniform(.5,1);g=max(0,.20*(1-u/1.2));s=int(50+90*u);yy_,xx_=np.mgrid[-s:s+1,-s:s+1]/s;b=np.exp(-(xx_**2+yy_**2)*4)[...,None].astype(np.float32);koy(im,(b*np.array([150,170,185],np.float32),1-b),(TOP[4][0]+R*np.cos(an))*q,(TOP[4][1]-60+R*np.sin(an)*.6-60*u)*q,g)
    im*=fa3;im+=fc
    # kumanda kolu
    vx=(pence(t+.05)[0]-pence(t-.05)[0])/.1;j=2+np.clip(vx/260,-2,2);koy(im,JY[int(round(j))],210*q,1440*q)
    # ışık durumu
    kar=ara(t,[(17.1,0),(17.7,1),(22.5,1),(23.0,.0)]);kz=27.85<t<30.6
    if kar>0:im*=1-.50*kar
    if t<.25 or (17.1<t<17.6 and int(t*24)%3==0):im*=.72
    for n,(ax,ay) in enumerate(AM):
        on=(n+int(t*(12 if kz else 4)))%(2 if kz else 3)==0
        if kar>.4:on=False
        ekle(im,AMs if on else AMk,ax*q,ay*q,1 if on else 1-.6*kar)
    for t0 in[o[1] for o in OLAY if o[0]=='kavra']:
        if 0<=t-t0<.3:ekle(im,isik(95,(1,.55,.15)),870*q,1500*q,.6*(1-(t-t0)/.3))
    # LED
    L=[l for l in LED if l[0]<=t][-1];u=(t-L[0])/.16 if L[0] else 1;c,al=LD[L[1]];w=c.shape[1];m=1.
    if L[1].endswith('_2') and L[0]:m=1
    fl=.94+.06*np.sin(t*70);r=im[int(315*q):int(315*q)+c.shape[0],int(110*q):int(110*q)+w]
    if u<1 and not L[1].endswith('_2'):n=int(w*u);r[:,:n]*=al[:,:n];r[:,:n]+=c[:,:n]*fl
    else:r*=al;r+=c*fl;ekle(im,LG[L[1]],540*q,415*q,.55*fl)
    # kamera
    z,kx,ky=kamera(t);s=z/q;M=np.float32([[s,0,540-kx*z],[0,s,960-ky*z]]);im=np.clip(im,0,255).astype(np.uint8)
    out=cv2.warpAffine(im,M,(1080,1920),flags=cv2.INTER_AREA if s<.8 else cv2.INTER_LINEAR) if False else cv2.warpAffine(cv2.GaussianBlur(im,(0,0),.45) if s<.8 else im,M,(1080,1920),flags=cv2.INTER_LINEAR)
    if t>KAPAN:
        o=float(ez((t-KAPAN)/1.4));out=out.astype(np.float32);out*=(1-.80*o)
        for (c,al),t0 in zip(SN,(31.5,33.1,37.9)):
            g=float(ez((t-t0)/.7))
            if g>0:
                c=SK[id(c)][0];al=SK[id_(al)] if False else SK[id(al)];out=out*(1-g*(1-al))+c*g
        out=np.clip(out,0,255).astype(np.uint8)
    if t>SURE-.5:out=(out*max(0,(SURE-t)/.5)).astype(np.uint8)
    return out
SK={}
for n,(c,al) in enumerate(SN):SK[id(c)]=(cv2.resize(c,(1080,1920),interpolation=cv2.INTER_AREA),);SK[id(al)]=cv2.resize(al,(1080,1920),interpolation=cv2.INTER_AREA)[...,None]
if __name__=='__main__':
    if sys.argv[1]=='k':
        cv2.imwrite(sys.argv[3],np.hstack([cv2.resize(kare(float(t)),(432,768),interpolation=cv2.INTER_AREA) for t in sys.argv[2].split(',')]))
    else:
        p,n=int(sys.argv[1]),int(sys.argv[2]);N=int(SURE*30);a,b=N*p//n,N*(p+1)//n
        f=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1920','-r','30','-i','-','-c:v','libx264','-preset','medium','-crf','17','-pix_fmt','yuv420p',O+f'p{p}.mp4'],stdin=subprocess.PIPE)
        for i in range(a,b):f.stdin.write(kare(i/30).tobytes())
        f.stdin.close();f.wait()
