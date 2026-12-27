import sys,subprocess,time;from sahne import *;import kus
J=INIS+1.45;SURE=J+8.45
U={k:cv2.imread(D+f'u_{k}.png',cv2.IMREAD_UNCHANGED).astype(np.float32)/255 for k in('baslik','c1','c1b','c2','c3','url','logo')}
ss=lambda a,b,x:(lambda q:q*q*(3-2*q))(min(1,max(0,(x-a)/(b-a))))
rg=np.random.default_rng(11)
# duman dokuları
tw=96;yy,xx=np.mgrid[0:tw,0:tw]/(tw-1)*2-1;TXR=[]
for k in range(8):
    q=gaussian_filter(rg.standard_normal((tw,tw)),9,mode='wrap')*9*2.2+gaussian_filter(rg.standard_normal((tw,tw)),4,mode='wrap')*3.0;TXR.append(np.clip(1-np.hypot(xx,yy),0,1)**1.1*np.clip(.62+.8*q,0,1.3))
TXR=np.array(TXR,np.float32).copy();TXR[:,0]=TXR[:,-1]=0;TXR[:,:,0]=TXR[:,:,-1]=0
def tohum(i,n):
    H0_=h[i];e=rg.random(n);yan=rg.random(n);u=rg.random(n);sg=np.where(rg.random(n)<.5,-1,1);uc=yan<.30
    P=np.stack([np.where(uc,X[i]+H0_,X[i]+u*H0_*.98),np.full(n,.004*H0_),np.where(uc,(u-.5)*w[i],sg*w[i]/2)],1)
    dis=np.stack([np.where(uc,1.,(u-.35)*.5),np.zeros(n),np.where(uc,(u-.5)*.9,sg*1.)],1);return P,dis,e
YER={}
for i in range(4,10):
    n1,n2=(3000,4200) if i==9 else (260,240);YER[i]=(tohum(i,n1),rg.random((n1,5)),tohum(i,n2),rg.random((n2,5)))
def inis(i):return INIS-.06 if i==9 else (HV[i]+.42*OL[i] if i<8 else HV[8]+.75)
def serpinti(v,rgb,dep):
    R=[]
    for i,(a,ra,b,rb) in YER.items():
        ta=float(zam(v))-float(zam(inis(i)))
        if ta<=0 or ta>9:continue
        s=h[i];q=np.sqrt(s/29.75);g=1. if i==9 else .45;tt=ta/q
        P0,d,e=a;sp=(5+19*ra[:,0]**1.5)*q*g;k=1.5/q;m=(1-np.exp(-k*ta))/k
        P=P0+d*(sp*m)[:,None];P[:,1]+=(1.5+13*ra[:,1]**2.2)*q*g*m+.12*s*(1-np.exp(-tt*.5))*ra[:,2]*.25;r=(.012+.030*ra[:,3]**2+.050*(1-np.exp(-tt*.9)))*s*(1 if i==9 else .6)
        al=(.34 if i==9 else .20)*np.exp(-tt/1.5)*np.clip(tt*9,0,1)
        for my in(1,0):
            Q=P.copy();
            if my:Q[:,1]*=-1
            x,y,z=yans(v,Q);ok=(z>r*1.2)
            c=(.52+.36*np.clip(P[:,1]/(.10*s),0,1))*(.72+.5*ra[:,0]);R.append(np.stack([x,y,r/z*1507,z,al*np.ones(len(x))*(.35 if my else 1),1.42*c,1.02*c,.95*c,(ra[:,4]*8)//1],1)[ok])
        P0,d,e=b;sp=(4+15*rb[:,0])*q*g;vy=(4+20*rb[:,1]**1.3)*q*g;P=P0+d*(sp*ta)[:,None];P[:,1]+=vy*ta-4.9*ta*ta;ok=P[:,1]>0
        if ok.any():
            x,y,z=yans(v,P[ok]);r=(.0011+.0026*rb[ok,2]**2)*s;R.append(np.stack([x,y,np.maximum(r/z*1507,1.6),z,np.full(len(x),.85)*np.clip(1.6-tt,0,1),np.full(len(x),1.25),np.full(len(x),.92),np.full(len(x),.84),np.zeros(len(x))],1)[z>0])
    if R:
        R=np.concatenate(R);R=R[np.argsort(-R[:,3])].astype(np.float32).copy();Lb.serp(rgb.ctypes.data_as(C.c_void_p),dep.ctypes.data_as(C.c_void_p),W,H,len(R),R.ctypes.data_as(C.c_void_p),TXR.ctypes.data_as(C.c_void_p),tw)
nk=30;KP=np.zeros((nk,3))
for q in range(nk):
    while 1:
        x_=rg.uniform(36,78);sl=rg.uniform(.50,.62) if q<11 else (rg.uniform(-.12,.02) if q<18 else rg.uniform(.05,.5));z_=10-sl*(x_+9)
        if (abs(z_)>11.5 or x_>62) and all(np.hypot(x_-k[0],z_-k[2])>1.1 for k in KP[:q]):break
    KP[q]=x_,0,z_
KR=rg.random((nk,6))
def kuslar(v,rgb,dep):
    lis=[]
    for i in range(nk):
        t0=INIS+.05+KR[i,0]*.7;ta=max(0,v-t0);P=KP[i].copy();boy=2.3*(.88+.24*KR[i,1])
        if ta>0:
            a=min(ta,.8);m=a*a/1.6+max(0,ta-.8);P+=np.array([5+3*KR[i,2],6.5+4.5*KR[i,3],-6-5*KR[i,4]])*m*1.35
            im=kus.UC[int((v*2.6+KR[i,5])*8)%8];b=boy*1.35;my=.5
        else:im=kus.DUR[int((v*.35+KR[i,5]*7)%7<2.6)];b=boy;my=1.
        lis.append((P,im,b,my,ta))
    p,*_=cam(v);lis.sort(key=lambda q:-np.linalg.norm(q[0]-p))
    for P,im,b,my,ta in lis:
        x,y,z=yans(v,P[None]);x,y,z=float(x[0]),float(y[0]),float(z[0])
        if z<1:continue
        px=b/z*1507
        if px<5 or px>900:continue
        n=max(4,int(round(px)));sp=cv2.resize(im,(n,n),interpolation=cv2.INTER_AREA)
        for rf in((1,0) if ta==0 else (0,)):
            q=sp[::-1] if rf else sp;yy0=int(round(y)) if rf else int(round(y-px*my));xx0=int(round(x-px*.5));
            a0,b0=max(0,yy0),min(H,yy0+n);c0,d0=max(0,xx0),min(W,xx0+n)
            if a0>=b0 or c0>=d0:continue
            q=q[a0-yy0:b0-yy0,c0-xx0:d0-xx0];g=(dep[a0:b0,c0:d0]>z*(.86 if rf else .98));al=q[:,:,3:]*(.40 if rf else 1);al=al*g[...,None]
            col=q[:,:,:3]**2.2/np.maximum(q[:,:,3:],1e-3)*1.02;f=.12;col=col*(1-f)+np.array([.8,.46,.44])*f;o=rgb[a0:b0,c0:d0];o+= (col-o)*np.clip(al,0,1)
vy,vx=np.mgrid[0:H,0:W].astype(np.float32);VG=(1-.30*np.clip(((vx/W-.5)**2*1.2+(vy/H-.5)**2*1.5)*1.7,0,1))[...,None].astype(np.float32)
def bind(im,k,a,dy=0):
    if a<=0:return im
    u=U[k]
    if dy:u=cv2.warpAffine(u,np.float32([[1,0,0],[0,1,dy]]),(W,H))
    al=u[:,:,3:]*a;return im*(1-al)+u[:,:,2::-1]*al
def son(v,n=None):
    rgb,dep=kare(v,n);kuslar(v,rgb,dep);serpinti(v,rgb,dep)
    ks=cv2.resize(rgb,(W//4,H//4),interpolation=cv2.INTER_AREA);bl=cv2.GaussianBlur(np.maximum(ks-.95,0),(0,0),9);rgb+=cv2.resize(bl,(W,H))*.35
    im=ton(rgb*VG);im=im+(im*im*(3-2*im)-im)*.42
    k=ss(INIS+.45,J+.9,v);
    if k>0:im=im*(1-k*np.array([.60,.68,.52],np.float32))
    e=1-ss(1.62,1.95,v);im=bind(im,'baslik',e)
    ck=1-ss(J+5.75,J+6.15,v);im=bind(im,'c1',ss(J-.65,J-.05,v)*ck,(1-ss(J-.65,J+.1,v))*20);im=bind(im,'c1b',ss(J+1.0,J+1.6,v)*ck,(1-ss(J+1.0,J+1.75,v))*20);im=bind(im,'c2',ss(J+2.1,J+2.7,v)*ck)
    im=bind(im,'logo',ss(J+1.2,J+1.95,v));im=bind(im,'url',ss(J+2.9,J+3.5,v));im=bind(im,'c3',ss(J+6.2,J+6.8,v))
    im=im*(1-ss(SURE-.35,SURE,v)*.0)
    g=np.random.default_rng(int(v*30+.5)).standard_normal((H//2,W//2)).astype(np.float32);im=im+cv2.resize(g,(W,H))[...,None]*.007
    return (np.clip(im,0,1)*255+.5).astype(np.uint8)
if __name__=='__main__':
    if sys.argv[1]=='bak':
        ts=[float(x) for x in sys.argv[3].split(',')];im=[]
        for v in ts:
            a=son(v,8)
            if len(sys.argv)>4:
                a=a.copy()
                for x0,y0,x1,y1 in((0,0,1080,320),(0,1520,1080,1920),(860,1050,1080,1520)):a[y0:y1,x0:x1]=a[y0:y1,x0:x1]//2+np.array([100,0,0],np.uint8)
            im.append(cv2.resize(a,(432,768),interpolation=cv2.INTER_AREA)[:,:,::-1])
        n=min(5,len(im));im+=[im[0]*0]*((-len(im))%n);cv2.imwrite(sys.argv[2],np.vstack([np.hstack(im[i:i+n]) for i in range(0,len(im),n)]))
    else:
        N=int(SURE*30);B=int(sys.argv[2]) if len(sys.argv)>2 else 0;ff=subprocess.Popen(f'ffmpeg -y -loglevel error -f rawvideo -pix_fmt rgb24 -s {W}x{H} -r 30 -i - -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -c:v libx264 -preset medium -crf 16 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv son_.mp4'.split(),stdin=subprocess.PIPE);a=time.time()
        for i in range(B,N):
            ff.stdin.write(son(i/30).tobytes())
            if i%60==0:print(i,N,round(time.time()-a),flush=True)
        ff.stdin.close();ff.wait()==0 and os.rename('son_.mp4','son.mp4' if B else 'gor.mp4');print('bitti')
