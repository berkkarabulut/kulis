import cv2,numpy as np,sys,subprocess,math,os
from zaman import *
cv2.setNumThreads(1);FPS=30
ss=lambda a,b,x:(lambda q:q*q*(3-2*q))(min(1,max(0,(x-a)/(b-a))));mix=lambda a,b,k:a+(b-a)*k
D=os.environ.get('DEN');LI=['g1','g2','g3','g4','g5','gun','gece']
def yukle(k,i):
  if D:
    i2=i if i in('g2','gun','gece') else 'g2';a=np.load(f'd_{k}_{i2}.npy').astype(np.float32);return cv2.resize(a,(1080,1920),interpolation=cv2.INTER_LINEAR)
  return np.load(f's_{k}_{i}.npy').astype(np.float32)
RY=(530,1390);RX=dict(avo=(425,1080),muz=(0,660))
def temiz(a):  # duvarın üstünde ve kenarda tek tük parlayan noktaları sil
  op=cv2.morphologyEx(a,cv2.MORPH_OPEN,np.ones((31,31),np.uint8));b=(a.max(2)>1.6*op.max(2)+.10).astype(np.uint8);bol=np.zeros_like(b);bol[:175]=1;bol[:215,560:760]=1;bol[:240,:30]=1;bol[330:520,1000:]=1;b=cv2.dilate(b*bol,np.ones((11,11),np.uint8)).astype(np.float32);w=1-b;p=cv2.blur(a*w[:,:,None],(41,41))/np.maximum(cv2.blur(w,(41,41)),.02)[:,:,None];b=cv2.GaussianBlur(b,(0,0),1.5)[:,:,None];return (a*(1-b)+p*b).astype(np.float32)
AR={i:temiz(yukle('arka',i)[:,:,:3].copy()) for i in LI};KR={}
for k in('avo','muz'):
  for i in LI:a=yukle(k,i)[RY[0]:RY[1],RX[k][0]:RX[k][1]];KR[k,i]=np.dstack([a[:,:,:3],a[:,:,3]]).copy()
ALF={k:KR[k,'gun'][:,:,3].copy() for k in('avo','muz')}
rng=np.random.default_rng(4)
def gur(sh,s):return cv2.resize(rng.standard_normal((int(sh[0]/s)+2,int(sh[1]/s)+2)).astype(np.float32),(sh[1],sh[0]),interpolation=cv2.INTER_CUBIC)
# muz benekleri
sh=ALF['muz'].shape;BN=gur(sh,46)*.55+gur(sh,20)*.62+gur(sh,9)*.30;BN=(BN-BN.min())/(BN.max()-BN.min());_v=np.sort(BN[ALF['muz']>.5]);BN=np.interp(BN,_v[::50],np.linspace(0,1,len(_v[::50]))).astype(np.float32)
# yüzün üstüne benek az gelsin
_yy,_xx=np.mgrid[0:sh[0],0:sh[1]];BN=BN+.34*np.exp(-(((_xx-348)/92)**2+((_yy+RY[0]-962)/88)**2)**2).astype(np.float32)
# avokado eti
g=KR['avo','gun'];et=((g[:,:,0]>.62*g[:,:,1])&(g[:,:,1]>2.0*g[:,:,2])&(g[:,:,0]<1.35*g[:,:,1])&(g[:,:,3]>.5)).astype(np.uint8);et=cv2.morphologyEx(et,cv2.MORPH_OPEN,np.ones((7,7),np.uint8));ET=cv2.GaussianBlur(et.astype(np.float32),(0,0),2.2)
sh=ALF['avo'].shape;LK=gur(sh,60)*.6+gur(sh,24)*.5+gur(sh,8)*.22;LK=(LK-LK.min())/(LK.max()-LK.min());_v=np.sort(LK[ET>.5]);LK=np.interp(LK,_v[::50],np.linspace(0,1,len(_v[::50]))).astype(np.float32)
def isik(t):
  w={};
  def gz(h,g):  # h 1..5
    i=min(4,max(1,int(h)));f=h-i;w[f'g{i}']=w.get(f'g{i}',0)+(1-f)*g;w[f'g{i+1}']=w.get(f'g{i+1}',0)+f*g
  def gunduz(h,g=1,a=1):gz(h,g);w['gun']=a
  for a,b in(L1,L2,L3):
    if a<=t<b:
      k=(t-a)/(b-a)
      if k<.40:q=k/.40;gunduz(2.6+2.4*q,1-.5*q**3,1-.65*q)
      elif k<.62:w['gece']=1.0;w['gun']=.10
      else:q=(k-.62)/.38;gunduz(1+1.1*q,.4+.6*q,.35+.65*q)
      return w
  if t>=GB[0] and t<GS[1]:
    if t<GB[1]:
      k=(t-GB[0])/(GB[1]-GB[0]);q=min(1,k/.6);gunduz(2.6+2.4*q,(1-.5*q**3)*(1-ss(.55,.8,k)),(1-.72*q)*(1-ss(.6,1,k))+.03);w['gece']=1.25*ss(.55,1,k)
    elif t<GS[0]:w['gece']=1.25;w['gun']=.03
    else:k=(t-GS[0])/(GS[1]-GS[0]);w['gece']=1.25*(1-ss(0,.4,k));gunduz(1+1.1*k,ss(.2,.8,k),.03+.97*ss(.2,1,k))
    return w
  s=0
  for a in(0,L1[1],L2[1],L3[1],GS[1]):
    if t>=a:s=a
  gunduz(2.1+min(.5,(t-s)*.09));return w
def gun(t):return sum(t>=a for a in(L1[0]+.4,L2[0]+.35,L3[0]+.35,GB[0]+.7,GS[0]+.45))  # 0..5
BENEK=[.03,.10,.20,.32,.42,.80]
def ton(x):x=np.maximum(x*.78,0);y=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);return np.clip(y,0,1)**(1/2.2)*255
def yazi(k):a=cv2.imread(f'y_{k}.png',cv2.IMREAD_UNCHANGED).astype(np.float32);return a[:,:,:3],a[:,:,3:]/255
import json;Y={k:yazi(k) for k in json.load(open('y.json'))}
def konus(t,kim):
  for a,b,k,n in SZ:
    if k==kim:
      d=.16*HECE[n]+.05
      if a+.05<=t<a+.05+d:return .5-.5*math.cos((t-a-.05)/.16*2*math.pi)
  return 0
def kirp(t,seed):  # göz kırpma 0 açık 1 kapalı
  P=[1.0,3.6,5.2,8.8,10.6,12.6,21.9,24.6,29.0] if seed=='a' else [.8,2.6,5.0,8.2,12.2,22.6,26.55,28.4];return max(max(0,1-abs(t-p)/.085) for p in P)
# yüz: merkezler (ekran pikseli), eğim
AVY=dict(c=(728,945),dx=58,rx=33,ry=39,ag=(728,1010));MZY=dict(c=(346,948),dx=36,rx=28,ry=34,ag=(350,1008))
def durum(t):
  # bakış (x,y) -1..1, kapak 0..1 ; m muz, a avokado
  gece=GB[0]+.75<t<GS[0]+.5
  m=dict(b=(.85,-.05),k=.10);a=dict(b=(-.85,0),k=.12)
  if L2[1]<t<L2[1]+.9:a.update(b=(.6,-.7),k=.2)
  if 7.5<t<9.5:a.update(b=(.35,-.75) if t<8.6 else (-.8,0),k=.30);
  if 8.9<t<L3[0]:m.update(b=(.1,.05),k=.42)
  if L3[1]<t<11.0:m.update(b=(.85,0),k=.45);a.update(b=(.2,.6),k=.35)
  if 11.0<=t<13.35:a.update(b=(-.7,.1),k=.28);m.update(b=(.8,0) if t<12.5 else (0,.1),k=.45)
  if gece:
    m.update(k=1,b=(0,.4));k=1-ss(14.75,15.05,t)+ss(19.35,19.85,t);bx=(0,0)
    if 15.05<t:bx=(-.9,0) if t<15.35 else (.9,0) if t<15.65 else (0,0) if t<16.9 else (-.95,0) if t<18.6 else (0,.3)
    a.update(k=min(1,max(.0,k)),b=bx)
  if t>=GS[0]+.5:
    m.update(b=(.85,-.05),k=.42);a.update(b=(0,.5),k=.55)
    if 23.0<t<25.9:a.update(b=(-.75,.0),k=.40)
    if 25.6<t<27.2:m.update(b=(0,.05),k=.36);a.update(b=(-.5,.3),k=.45)
    if t>=27.2:a.update(b=(-.8,0) if t<29.0 else (0,.05),k=.34);m.update(b=(.8,0) if t<28.6 else (0,.05),k=.40)
  return m,a
_g={}
def yumus(t,kim):  # bakışı/kapaklı yumuşat
  s=[durum(t-d)[0 if kim=='m' else 1] for d in(0,.03,.06,.09,.12)];return (sum(q['b'][0] for q in s)/5,sum(q['b'][1] for q in s)/5),sum(q['k'] for q in s)/5
def yuz(f,y,M,t,kim,ten,isk):
  S=3;x0,y0=int(y['c'][0]-150),int(y['c'][1]-110);W=300;H=230;R=f[y0:y0+H,x0:x0+W];big=cv2.resize(R,(W*S,H*S),interpolation=cv2.INTER_CUBIC)
  T=lambda p:tuple(int(round(v)) for v in((M[0,0]*p[0]+M[0,1]*p[1]+M[0,2]-x0)*S,(M[1,0]*p[0]+M[1,1]*p[1]+M[1,2]-y0)*S))
  ac=math.degrees(math.atan2(M[1,0],M[0,0]));(bx,by),kap=yumus(t,kim);kap=max(kap,kirp(t,kim)) if kap<.95 else 1
  ko=np.array([12,20,34],np.float32)*.9
  for s in(-1,1):
    cx,cy=y['c'][0]+s*y['dx'],y['c'][1];rx,ry=y['rx'],y['ry'];c=T((cx,cy))
    if kap>=.93:cv2.ellipse(big,T((cx,cy+4)),(int(rx*S*.85),int(ry*S*.32)),ac,15,165,tuple(map(float,ten*.28)),int(5.5*S*.8),cv2.LINE_AA);continue
    m=np.zeros(big.shape[:2],np.uint8);cv2.ellipse(m,c,(int(rx*S),int(ry*S)),ac,0,360,255,-1,cv2.LINE_AA)
    go=np.zeros(big.shape[:2],np.uint8);cv2.ellipse(go,(c[0],c[1]+2*S),(int(rx*S+3.0*S),int(ry*S+3.0*S)),ac,0,360,255,-1,cv2.LINE_AA);g_=cv2.GaussianBlur(go,(0,0),3*S)[:,:,None].astype(np.float32)/255*.38;big[:]=big*(1-g_)+ten*.25*g_
    ey=np.empty_like(big);ey[:]=np.array([232,242,248],np.float32)*isk;gr=np.clip((np.arange(H*S)-c[1])/(ry*S),-1,1)[:,None,None];ey*=1.0-.13*(gr<0)*(-gr);
    p=T((cx+bx*rx*.42,cy+by*ry*.40));pr=int(rx*.60*S);cv2.circle(ey,p,pr,tuple(map(float,ko)),-1,cv2.LINE_AA);cv2.circle(ey,(p[0]-int(pr*.34),p[1]-int(pr*.40)),int(pr*.27),(float(250*max(.55,isk.max())),)*3,-1,cv2.LINE_AA);cv2.circle(ey,(p[0]+int(pr*.36),p[1]+int(pr*.34)),int(pr*.12),(float(150*isk.max()),)*3,-1,cv2.LINE_AA)
    # üst kapak
    ly=c[1]-ry*S+2*ry*S*kap;eg=(s if kim=='a' else s)*.0;yyy=np.arange(H*S)[:,None];xxx=np.arange(W*S)[None];kb=(xxx-c[0])*(math.tan(math.radians(ac))+eg)-.10*ry*S*(1-((xxx-c[0])/(rx*S))**2);lm=np.clip((ly+kb-yyy)/1.5+.5,0,1)[:,:,None].astype(np.float32);ln=np.clip(1-np.abs(ly+kb-yyy)/(2.2*S),0,1)[:,:,None].astype(np.float32);ey=ey*(1-lm)+ten*.86*lm;ey=ey*(1-ln)+ten*.30*ln
    m=m[:,:,None].astype(np.float32)/255;big[:]=big*(1-m)+ey*m
  # ağız
  k=konus(t,kim);a=T(y['ag']);koy=tuple(map(float,np.array([18,14,58],np.float32)*max(.35,isk.max())));w=y['rx']*.62
  if k>.12:
    cv2.ellipse(big,a,(int(w*S*(.95-.15*k)),int((4+15*k)*S)),ac,0,360,koy,-1,cv2.LINE_AA)
    if k>.45:cv2.ellipse(big,(a[0],a[1]+int((4+15*k)*S*.55)),(int(w*S*.55),int(6*k*S)),ac,0,360,tuple(map(float,np.array([96,92,214],np.float32)*max(.4,isk.max()))),-1,cv2.LINE_AA)
  else:
    gul=(kim=='a' and 15.7<t<17.4);uz=(t>GS[0]+.5) or (kim=='m' and t>8.9)
    if gul:cv2.ellipse(big,(a[0],a[1]-7*S),(int(w*S),int(11*S)),ac,20,160,koy,int(4.5*S),cv2.LINE_AA)
    elif uz:cv2.ellipse(big,(a[0],a[1]+8*S),(int(w*S*.9),int(8*S)),ac,205,335,koy,int(4.5*S),cv2.LINE_AA)
    else:cv2.line(big,(a[0]-int(w*S*.7),a[1]),(a[0]+int(w*S*.7),a[1]),koy,int(4.5*S),cv2.LINE_AA)
  f[y0:y0+H,x0:x0+W]=cv2.resize(big,(W,H),interpolation=cv2.INTER_AREA)
def govde(t,kim,ay):  # ayak noktası etrafında salınım
  k=konus(t,kim);r=0;sy=1+.010*math.sin(t*2.3+(1 if kim=='a' else 0))
  for a,b,q,n in SZ:
    if q==kim:
      d=.16*HECE[n];x=t-a
      if 0<=x<d+.3:e=min(1,x/.08)*(1-ss(d,d+.3,x));r+=e*2.0*math.sin(x*2*math.pi/.46);sy+=e*.022*math.sin(x*2*math.pi/.23)
  if kim=='a':
    if 14.75<t<15.3:sy+=.05*math.sin(ss(14.75,15.3,t)*math.pi)
    if t>GS[0]+.5:sy-=.035;r+=2.2
    if 16.95<t<19.3:r-=4*ss(16.95,17.3,t)*(1-ss(18.9,19.3,t))
  else:
    if GB[0]+.8<t<GS[0]+.5:r-=3.5;sy+=.012*math.sin(t*1.9)
    if t>GS[0]+.5:r-=3.0;sy-=.03
  r=math.radians(r);M=np.array([[1,0,ay[0]],[0,1,ay[1]],[0,0,1]])@np.array([[math.cos(r),-math.sin(r),0],[math.sin(r),math.cos(r),0],[0,0,1]])@np.diag([1/math.sqrt(sy),sy,1])@np.array([[1,0,-ay[0]],[0,1,-ay[1]],[0,0,1]]);return M[:2]
gx,gy=np.meshgrid(np.arange(1080,dtype=np.float32),np.arange(1920,dtype=np.float32));VIN=(1-.34*np.clip(np.hypot((gx-540)/900,(gy-950)/1250),0,1.2)**2.2)[:,:,None]
def kare(t):
  w={k:v for k,v in isik(t).items() if v>.004};o=np.zeros((1920,1080,3),np.float32)
  for k,v in w.items():cv2.scaleAdd(AR[k],v,o,o)
  d=gun(t);yz=[];HAM={}
  for k,kim,ay in(('muz','m',(330,1345)),('avo','a',(728,1345))):
    x0,x1=RX[k];c=np.zeros(KR[k,'gun'].shape,np.float32)
    for q,v in w.items():cv2.scaleAdd(KR[k,q],v,c,c)
    al=ALF[k][:,:,None];c=c[:,:,:3];HAM[kim]=float(np.median(c[940-RY[0]-60:940-RY[0]-40,(346 if kim=='m' else 728)-x0-20:(346 if kim=='m' else 728)-x0+20,1]))
    if k=='muz':u=BENEK[d];m=np.clip((u-BN)/.07+.5,0,1)[:,:,None];c=c*(1-m*np.array([.74,.82,.60],np.float32));c=c*(1-(.0 if d<5 else .22)*np.array([.6,1,.6],np.float32)) 
    else:
      if d==5:l=np.clip((LK-.40)/.34,0,1)[:,:,None];r_=np.array([.82,.50,.52],np.float32)*(1-l)+np.array([.34,.17,.20],np.float32)*l;e=ET[:,:,None];c=c*(1-e+e*r_);c=c*(1-(1-e)*.25)
      elif d==4:c=c*(1+ET[:,:,None]*np.array([.10,.02,-.05],np.float32))
    M=govde(t,kim,ay);Mw=M.astype(np.float32).copy();Mw[:,2]=M[:,:2]@np.array([x0,RY[0]])+M[:,2]-np.array([x0,RY[0]]);h_,w_=c.shape[:2];c=cv2.warpAffine(c,Mw,(w_,h_),flags=cv2.INTER_LINEAR);al=cv2.warpAffine(al,Mw,(w_,h_))[:,:,None];R=o[RY[0]:RY[1],x0:x1];R[:]=R*(1-al)+c;yz.append((kim,M,c,x0))
  f=ton(o)[:,:,::-1].copy()
  for kim,M,c,x0 in yz:
    y=AVY if kim=='a' else MZY;cx,cy=int(y['c'][0]-x0),int(y['c'][1]-RY[0]);b=c[cy-75:cy-52,cx-30:cx+30].reshape(-1,3) if kim=='a' else c[cy-70:cy-48,cx-24:cx+24].reshape(-1,3);tl=np.median(b,0);ten=ton(tl)[::-1].astype(np.float32);ref=np.array([.50,.56,.16]) if kim=='a' else np.array([.62,.42,.05]);isk=float(np.clip((HAM[kim]/ref[1])**.45*1.05,.22,1));gc=w.get('gece',0)>.3 and w.get('gun',0)<.3;yuz(f,y,M,t,kim,ten,np.array([1.0,.86,.74] if gc else [.97,.99,1.0],np.float32)*isk)
  def yz_(k,a_,dy=0,tint=None):
    if a_>0:
      c,a=Y[k]
      if dy:c=np.roll(c,int(dy),0);a=np.roll(a,int(dy),0)
      a=a*a_;f[:]=f*(1-a)+(c if tint is None else c*tint)*a
  is_=ton(np.median(o[500:540,440:460].reshape(-1,3),0))[::-1]/235;yz_(f'g{d+1}',1,tint=None if d==4 else np.clip(is_,0,1).astype(np.float32)*.98+.02)
  f*=VIN;gc=np.array([.86,.72,.66],np.float32)
  dd=ss(J-.1,J+1.0,t)
  for a,b,kim,n in SZ:
    if a<=t<b+.15:yz_(n,(1 if a<=0 else ss(a,a+.14,t))*(1-ss(b,b+.14,t)),(1-ss(a,a+.2,t))*14 if a>0 else 0,gc if GB[1]<a<GS[0] else None)
  f*=1-.80*dd
  yz_('logo',ss(J+1.2,J+1.9,t)*(1-ss(J+5.75,J+6.1,t)));yz_('var',ss(J+6.1,J+6.6,t))
  z=1+.045*ss(21.3,29.5,t)
  if z>1.0005 and t<J-.1:f=cv2.warpAffine(f,np.float32([[z,0,540*(1-z)],[0,z,900*(1-z)]]),(1080,1920),flags=cv2.INTER_LINEAR)
  return np.clip(f,0,255).astype(np.uint8)
if __name__=='__main__':
  if sys.argv[1]=='k':
    T=[float(x) for x in sys.argv[2].split(',')];n=7;W=np.zeros((640*((len(T)+n-1)//n),360*n,3),np.uint8)
    for i,t in enumerate(T):
      f=kare(t)
      if len(sys.argv)>4:r=f.copy();r[:320]=(0,0,255);r[1520:]=(0,0,255);r[1050:1520,860:]=(0,0,255);f=cv2.addWeighted(f,.86,r,.14,0)
      W[i//n*640:i//n*640+640,i%n*360:i%n*360+360]=cv2.resize(f,(360,640),interpolation=cv2.INTER_AREA)
    cv2.imwrite(sys.argv[3],W,[1,92])
  else:
    I,N=int(sys.argv[1]),int(sys.argv[2]);tot=int(BIT*FPS);a=tot*I//N;b=tot*(I+1)//N
    ff=subprocess.Popen(f'ffmpeg -y -loglevel error -f rawvideo -pix_fmt rgb24 -s 1080x1920 -r {FPS} -i - -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -c:v libx264 -preset faster -crf 13 -maxrate 4600k -bufsize 9M -aq-mode 3 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv p{I}.mp4'.split(),stdin=subprocess.PIPE)
    for k in range(a,b):ff.stdin.write(cv2.cvtColor(kare(k/FPS),cv2.COLOR_BGR2RGB).tobytes())
    ff.stdin.close();ff.wait()
