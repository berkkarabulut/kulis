"""skia ile kurulan Reels'lerin ortak parçaları: yazı tipleri, balon, kapanış, render. kur.py: from skiaort import *; calis(kare,klasor,BIT)"""
import skia,numpy as np,sys,subprocess,math,os,cv2,random
W,H=1080,1920;FPS=30;_F='/usr/share/fonts/truetype/google-fonts/ofl/';_Q='/home/claude/is/ortak/'
C=lambda r,g,b,a=1.:skia.Color4f(r/255,g/255,b/255,a);SO=skia.SamplingOptions(skia.CubicResampler.Mitchell())
_tf=skia.Typeface.MakeFromFile;CT=_tf(_F+'crimsontext/CrimsonText-SemiBoldItalic.ttf');DM6=_tf(_Q+'dm600.ttf');FG7=_tf(_Q+'dm700.ttf')
ss=lambda a,b,x:(lambda q:q*q*(3-2*q))(min(1,max(0,(x-a)/(b-a))));lerp=lambda a,b,q:a+(b-a)*q
def P(c,**k):
  p=skia.Paint(AntiAlias=True,Color4f=c);[getattr(p,'set'+a)(b) for a,b in k.items()];return p
GOL=lambda s,dy=8,a=.35:skia.ImageFilters.DropShadow(0,dy,s,s,skia.Color4f(.05,.02,.10,a).toColor())
def im(p):return skia.Image.fromarray(cv2.cvtColor(cv2.imread(p,-1),cv2.COLOR_BGR2BGRA) if cv2.imread(p,-1).shape[2]==3 else _on(cv2.imread(p,-1)),colorType=skia.kBGRA_8888_ColorType)
def _on(a):a=a.copy();a[...,:3]=(a[...,:3].astype(np.float32)*a[...,3:]/255).astype(np.uint8);return np.ascontiguousarray(a)
LG=im('/home/claude/is/dag/logo.png')
def yazi(c,m,x,y,f,s,p):fo=skia.Font(f,s);fo.setEdging(skia.Font.Edging.kAntiAlias);w=fo.measureText(m);c.drawString(m,x-w/2,y,fo,p);return w
def balon(c,L,x,y,kx,yon,t,a,b,s=58):
  """y: kuyruğun değdiği kenar. yon=1 kuyruk altta (balon y'nin üstünde), -1 kuyruk üstte, 0 kuyruksuz"""
  g=ss(a,a+.14,t)*(1-ss(b,b+.14,t))
  if g<=0:return
  fo=skia.Font(FG7,s);w=max(fo.measureText(m) for m in L)+76;h=len(L)*s*1.22+42;x0=max(80,min(W-80-w,x-w/2));y0=(y-h if yon>=0 else y)+(1-ss(a,a+.2,t))*14*(yon or 1);c.saveLayerAlpha(None,int(255*g));p=P(C(255,245,232));p.setImageFilter(GOL(14,10,.4));q=skia.Path();q.addRoundRect(skia.Rect.MakeXYWH(x0,y0,w,h),42,42)
  if yon:k=max(x0+56,min(x0+w-56,kx));e=y0+h if yon>0 else y0;r=skia.Path();r.moveTo(k-24,e-2*yon);r.lineTo(k,e+26*yon);r.lineTo(k+24,e-2*yon);r.close();q=skia.Op(q,r,skia.PathOp.kUnion_PathOp)
  c.drawPath(q,p);[yazi(c,m,x0+w/2,y0+21+s*(.93+i*1.22),FG7,s,P(C(42,21,16))) for i,m in enumerate(L)];c.restore()
def kapanis(a,t,J,JNG,BIT,L1,L2,p1=100,p2=112,koyu=.82):
  dd=ss(J-.2,J+.9,t)
  if dd>0:
    a=(a*(1-dd)+cv2.GaussianBlur(a,(0,0),12)*dd)*(1-koyu*dd);i=skia.Image.fromarray(np.dstack([np.clip(a,0,255).astype(np.uint8),np.full((H,W),255,np.uint8)]).copy(),colorType=skia.kBGRA_8888_ColorType);s=skia.Surface(W,H);c=s.getCanvas();c.drawImage(i,0,0)
    def bas(L,y,sz,g):
      if g<=0:return
      for i,m in enumerate(L):p=skia.Paint(AntiAlias=True,Shader=skia.GradientShader.MakeLinear([skia.Point(0,y-sz*.8),skia.Point(0,y+(len(L)-1)*sz*1.12+sz*.1)],[C(255,246,236,g).toColor(),C(255,165,133,g).toColor()]));p.setImageFilter(GOL(12,4,.7*g));yazi(c,m,540,y+i*sz*1.12,CT,sz,p)
    bas(L1,660,p1,ss(J+.5,J+1.1,t)*(1-ss(J+2.9,J+3.3,t)));g=ss(J+3.4,J+4,t);bas(L2,660,p2,g)
    if g>0:
      [yazi(c,m,540,762+(len(L2)-1)*p2*1.12+i*58,DM6,46,P(C(246,231,223,g))) for i,m in enumerate(('Takma adınla yazarsın,','gerçek adın görünmez.'))];y=900+(len(L2)-1)*p2;c.saveLayerAlpha(None,int(255*g));c.clipRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(450,y,180,180),44,44),True);c.drawImageRect(LG,skia.Rect.MakeXYWH(450,y,180,180),SO);c.restore()
    bas(['Herkesin bir kulisi var.'],1195+(len(L2)-1)*p2,66,ss(JNG+6.2,JNG+6.8,t));a=np.array(s.makeImageSnapshot().toarray(colorType=skia.kBGRA_8888_ColorType))[...,:3].astype(np.float32)
  if t>BIT-.5:a=a*max(0,(BIT-t)/.5)
  return np.clip(a,0,255).astype(np.uint8)
def calis(kare,O,BIT):
  if sys.argv[1]=='k':
    T=[float(x) for x in sys.argv[2].split(',')];n=6;K=np.zeros((768*((len(T)+n-1)//n),432*n,3),np.uint8)
    for i,t in enumerate(T):K[i//n*768:i//n*768+768,i%n*432:i%n*432+432]=cv2.resize(kare(t),(432,768),interpolation=cv2.INTER_AREA)
    cv2.imwrite(sys.argv[3],K)
  else:
    I,n=int(sys.argv[1]),int(sys.argv[2]);tot=int(BIT*FPS);a=tot*I//n;b=tot*(I+1)//n;p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1920','-r','30','-i','-','-c:v','libx264','-preset','medium','-crf','17','-pix_fmt','yuv420p',O+f'p{I}.mp4'],stdin=subprocess.PIPE)
    for k in range(a,b):p.stdin.write(kare(k/FPS).tobytes())
    p.stdin.close();p.wait()
