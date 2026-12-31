import skia,numpy as np,sys,subprocess,math,os,cv2,random
from zaman import *
W,H=1080,1920;FPS=30;O='/home/claude/is/dag/';F='/usr/share/fonts/truetype/google-fonts/ofl/';C=lambda r,g,b,a=1.:skia.Color4f(r/255,g/255,b/255,a)
FG='/home/claude/is/ortak/figtree.ttf'
def tf(p,w=None):
  t=skia.Typeface.MakeFromFile(p)
  if w:t=t.makeClone(skia.FontArguments().setVariationDesignPosition(skia.FontArguments.VariationPosition(skia.FontArguments.VariationPosition.Coordinates([skia.FontArguments.VariationPosition.Coordinate(int.from_bytes(b'wght','big'),w)]))))
  return t
import glob
CT=tf(F+'crimsontext/CrimsonText-SemiBoldItalic.ttf');Q='/home/claude/is/ortak/';DM6=tf(Q+'dm600.ttf');FG7=tf(Q+('fg700.ttf' if os.path.exists(Q+'fg700.ttf') else 'dm700.ttf'))
rng=random.Random(4)
# --- arazi: ses dalgasının çubukları
N=74;BG,AR=74,16;AD=BG+AR
def yuk(i):
  if i<4:return 90+30*i
  if 29<=i<=36:return [560,150,70,54,54,54,60,190][i-29]   # sessizlik
  b=150+ (i*15 if i<29 else 420+(i-37)*52 if i<=SON else max(120,1350-(i-SON)*190));return b+(70*math.sin(i*2.1)+60*math.sin(i*.9+1) if i not in(SON,) else 90)
HY=[max(54,yuk(i)) for i in range(N)];HY[SON]=max(HY[50:60])+130
X=lambda i:i*AD+BG/2;ZEM=0
def ust(i):return -HY[int(max(0,min(N-1,round(i))))]
def konum(t):  # dağcının ayak noktası (dünya)
  c=cubuk(t);i=math.floor(c);f=c-i
  if f<1e-6 or c>=SON:return X(c),ust(c),0,0
  a,b=ust(i),ust(i+1);z=f*f*(3-2*f);h=max(46,abs(a-b)*.30+46);y=a+(b-a)*z-h*4*f*(1-f)
  return X(i)+AD*z,y,math.sin(f*math.pi),f
def lerp(a,b,q):return a+(b-a)*q
def kar(c1,c2,q):return tuple(lerp(a,b,q) for a,b in zip(c1,c2))
# gökyüzü: öğleden sonra, gün batımı, gece, şafak
GK=[(0,(108,172,214),(247,222,190),(86,126,160)),(7.5,(236,140,104),(255,214,160),(128,86,110)),(11.5,(92,58,104),(236,128,104),(74,48,88)),(13.6,(16,18,46),(48,44,92),(24,24,54)),(20.0,(20,22,56),(70,56,110),(28,28,62)),(24.5,(94,110,176),(255,178,140),(76,66,116)),(41,(120,150,206),(255,206,160),(92,88,140))]
def gok(t):
  for (a,*u),(b,*v) in zip(GK,GK[1:]):
    if t<=b:q=ss(a,b,t);return [kar(x,y,q) for x,y in zip(u,v)]
  return GK[-1][1:]
def P(c,**k):p=skia.Paint(AntiAlias=True,Color4f=c);[getattr(p,'set'+a)(b) for a,b in k.items()];return p
GOL=lambda s,dy=8,a=.35:skia.ImageFilters.DropShadow(0,dy,s,s,skia.Color4f(.05,.02,.10,a).toColor())
def dagyolu(s,n,gen,yk):
  r=random.Random(s);p=skia.Path();p.moveTo(-200,900);x=-200;y=0;P_=[]
  while x<gen:
    P_.append((x,-r.uniform(.25,1)*yk));x+=r.uniform(.7,1.3)*n
  p.lineTo(*P_[0])
  for (a,b),(c,d) in zip(P_,P_[1:]):
    m=5
    for k in range(1,m+1):q=k/m;p.lineTo(a+(c-a)*q+r.uniform(-9,9),b+(d-b)*q+r.uniform(-16,16)*(k<m))
  p.lineTo(gen,900);p.close();return p,P_
DG=[dagyolu(3,360,5200,620),dagyolu(8,300,6200,470),dagyolu(13,240,7400,330)]
# kâğıt dokusu
_n=np.random.default_rng(2);kg=(_n.standard_normal((H,W))*.6+cv2.resize(_n.standard_normal((H//3,W//3)),(W,H))*1.0);lif=cv2.GaussianBlur(_n.standard_normal((H,W)),(0,0),sigmaX=7,sigmaY=.7);KAG=np.clip(1+.016*kg+.10*lif,.86,1.12).astype(np.float32)[...,None]
YL=[(rng.uniform(0,W),rng.uniform(0,1300),rng.uniform(1.2,3.6),rng.uniform(0,6)) for _ in range(120)];KR=[(rng.uniform(0,1.2),rng.uniform(0,1),rng.uniform(2.5,7),rng.uniform(.6,1.4),rng.uniform(0,6)) for _ in range(170)]
def yazi(c,m,x,y,f,s,p,al='c'):
  fo=skia.Font(f,s);fo.setEdging(skia.Font.Edging.kAntiAlias);w=fo.measureText(m);c.drawString(m,x-(w/2 if al=='c' else w if al=='r' else 0),y,fo,p);return w
def balon(c,m,x,y,kx,a,dy,kim):  # y: balon altı; kx: kuyruk x
  if a<=0:return
  fo=skia.Font(FG7,58);w=fo.measureText(m)+76;h=112;x0=max(80,min(W-80-w,x-w/2));y0=y-h+dy;c.saveLayerAlpha(None,int(255*a));p=P(C(255,245,232));p.setImageFilter(GOL(14,10,.4));q=skia.Path();q.addRoundRect(skia.Rect.MakeXYWH(x0,y0,w,h),42,42);k=max(x0+50,min(x0+w-50,kx))
  t=skia.Path();yk=y0+h if kim=='d' else y0;s=1 if kim=='d' else -1;t.moveTo(k-24,yk-2*s);t.lineTo(k,yk+24*s);t.lineTo(k+24,yk-2*s);t.close();c.drawPath(skia.Op(q,t,skia.PathOp.kUnion_PathOp),p);yazi(c,m,x0+w/2,y0+76,FG7,58,P(C(42,21,16)));c.restore()
ML=dict(d1='7 dakika mı?!',b1='Kısacık bi şey anlatcam.',b2='Ama en baştan alayım.',b3='Sen Ayşe’yi tanımıyosun.',b4='Dur, kapı çaldı.',b5='Geldim. Nerde kalmıştım?',b6='Neyse, baştan alayım.',b7='Neyse yüz yüze anlatırım.')
SUR=[(0,0),(3,0),(11,215),(12.7,246),(16.3,302),(20.6,330),(24.8,458),(25.6,460),(27.8,462)]
def sure(t):
  for (a,u),(b,v) in zip(SUR,SUR[1:]):
    if t<=b:return u+(v-u)*(t-a)/(b-a)
  return 462
def hap(c,t):  # ses kaydı balonu: önce ortada, sonra üstte
  g=ss(.1,.55,t)
  if g<=0:return
  q=ss(2.5,3.2,t);w,h=lerp(860,820,q),lerp(230,176,q);cx=540;y=lerp(480,352,q)+(1-g)*-90;a=g*(1-ss(J-.3,J+.2,t))
  if a<=0:return
  c.saveLayerAlpha(None,int(255*a));p=P(C(32,38,66));p.setImageFilter(GOL(22,16,.45));c.drawRoundRect(skia.Rect.MakeXYWH(cx-w/2,y,w,h),h*.36,h*.36,p);x0=cx-w/2;r=h*.27;cy=y+h/2;c.drawCircle(x0+h*.48,cy,r,P(C(255,138,101)));yp=skia.Path()
  if t<3 or t>27.8:yp.moveTo(x0+h*.48-r*.32,cy-r*.48);yp.lineTo(x0+h*.48+r*.52,cy);yp.lineTo(x0+h*.48-r*.32,cy+r*.48);yp.close();c.drawPath(yp,P(C(30,20,30)))
  else:[c.drawRoundRect(skia.Rect.MakeXYWH(x0+h*.48+d*r*.34-r*.13,cy-r*.42,r*.26,r*.84),5,5,P(C(30,20,30))) for d in(-1,1)]
  L=x0+h*.95;R=x0+w-h*.34;n=44;pr=sure(t)/462
  for i in range(n):
    k=i/(n-1);hh=HY[int(k*SON)]/1300*h*.50+9;xx=L+(R-L)*k;c.drawRoundRect(skia.Rect.MakeXYWH(xx-4,cy-hh/2-h*.09,8,hh),4,4,P(C(255,138,101) if k<=pr and t>3 else C(142,150,186)))
  s=sure(t) if t>3 else 462;yazi(c,f'{int(s//60)}.{int(s%60):02d}',L-4,y+h*.90,DM6,h*.165,P(C(200,206,230)),'l');yazi(c,'Buse',R+4,y+h*.90,DM6,h*.165,P(C(200,206,230)),'r');c.restore()
def dagci(c,x,y,t,hv,f):
  """kâğıttan küçük dağcı. (x,y) ayak"""
  ot=BEK[0]-.1<t<BEK[1]+.1;z=ss(BEK[0]-.1,BEK[0]+.4,t)*(1-ss(BEK[1]-.1,BEK[1]+.3,t));d=ss(*DUS,t)
  ko=0
  for a,b,q,n,h in SZ:
    if q=='d' and a<t<a+.15*h:ko=abs(math.sin((t-a)/.15*math.pi))
  c.save();c.translate(x,y)
  if t>DUS[0]:u=t-DUS[0];c.translate(-150*u*0-60*d,900*u*u*.9);c.rotate(-96*ss(0,.5,u)-20*u)
  sq=1-.10*max(0,1-abs(f-.0)*8) if 0<f<.15 else 1;c.scale(1.22*(2-sq),1.22*sq);gl=GOL(5,5,.38);nef=math.sin(t*3)*1.5
  def b(col,yol,g=True):p=P(C(*col));(p.setImageFilter(gl) if g else 0);c.drawPath(yol,p)
  def r(x,y,w,h,k):q=skia.Path();q.addRoundRect(skia.Rect.MakeXYWH(x,y,w,h),k,k);return q
  yv=30*z
  # çanta
  b((214,152,64),r(-52,-118+yv,40,66,14));b((150,96,40),r(-54,-128+yv,44,18,9))
  # bacaklar
  for s in(-1,1):
    c.save();c.translate(s*13,-40+yv);c.rotate((-34*hv*s if not z else -72*z*(1 if s>0 else .8)));b((52,60,98),r(-10,-4,20,44 if not z else 40,9));b((112,62,42),r(-12,30 if not z else 28,32,15,7));c.restore()
  b((226,84,62),r(-32,-116+yv,64,82,24));b((255,206,120),r(-32,-88+yv,64,9,2),False)
  # kollar
  kal=ss(24.8,25.2,t)*(1-ss(25.9,26.3,t))
  for s in(-1,1):
    c.save();c.translate(s*27,-100+yv);a=s*(-26-70*hv) if not kal else s*(-26-125*kal);a=lerp(a,s*-8,z);
    if t>DUS[0]:a=s*-80
    c.rotate(a);b((200,66,50),r(-8,-4,17,50,8));b((255,224,196),r(-8,38,17,17,8),False);c.restore()
  # baş
  by=-150+yv+nef+8*z;c.save();c.translate(2,by);c.rotate(10*z*math.sin(t*1.3)+ (6 if z else 0));q=skia.Path();q.addCircle(0,0,37);b((255,220,190),q)
  bx,by_=(.5,-.3)
  uyu=z>.5 and 13.7<t<16.1;gz=0
  if t<2.7:bx,by_=(.2,-1)
  if 2.6<t<11:bx,by_=(.8,-.35)
  if 18.5<t<20.7:bx,by_=(.0,-1)
  if 25.3<t<28.3:bx,by_=(0,-1) if t<26.6 else (0,.0)
  kp=max([0]+[max(0,1-abs(t-k)/.09) for k in(1.6,4.4,7.1,9.6,12.0,13.2,17.4,21.6,23.3,27.2)]);buy=1.35 if(t<2.7 or 18.7<t<20.7 or t>26.4) else 1
  for s in(-1,1):
    ex=s*14+4;ey=4
    if uyu or kp>.7:pa=P(C(60,36,30),Style=skia.Paint.kStroke_Style,StrokeWidth=4,StrokeCap=skia.Paint.kRound_Cap);c.drawArc(skia.Rect.MakeXYWH(ex-8,ey-5,16,11),10,160,False,pa)
    else:c.drawOval(skia.Rect.MakeXYWH(ex-9.5*buy,ey-11*buy,19*buy,22*buy),P(C(255,252,246)));c.drawCircle(ex+bx*4,ey+by_*4.5,5.4,P(C(34,22,24)));c.drawCircle(ex+bx*4-2,ey+by_*4.5-2,1.8,P(C(255,255,255)))
  my=22;pa=P(C(70,34,30),Style=skia.Paint.kStroke_Style,StrokeWidth=4,StrokeCap=skia.Paint.kRound_Cap)
  if ko>.2 or 18.7<t<20.6 or t>DUS[0]:c.drawOval(skia.Rect.MakeXYWH(-3,my-5,14,6+12*max(ko,.7)),P(C(90,30,34)))
  elif uyu:c.drawOval(skia.Rect.MakeXYWH(0,my-3,9,8+3*math.sin(t*3)),P(C(90,30,34)))
  elif 3<t<8.2 or 24.6<t<26:c.drawArc(skia.Rect.MakeXYWH(-7,my-12,22,18),25,130,False,pa)
  elif t>16.4 or t>8.2:c.drawArc(skia.Rect.MakeXYWH(-6,my,20,12),200,140,False,pa) if (t>20.7 or 8.2<t<13 or t>26) else c.drawLine(-4,my+2,12,my+2,pa)
  q=skia.Path();q.addArc(skia.Rect.MakeXYWH(-40,-54,80,72),180,180);q.close();b((46,112,120),q);b((236,228,214),r(-43,-27,86,16,8));q=skia.Path();q.addCircle(0,-58,12);b((236,228,214),q);c.restore()
  # kar birikmesi
  if z>0 and t>13.4:k=ss(13.4,16,t)*z;c.drawOval(skia.Rect.MakeXYWH(-26,by-52-16*k,56,22*k+2),P(C(246,248,255)));c.drawOval(skia.Rect.MakeXYWH(-54,by+18-10*k,44,14*k+1),P(C(246,248,255)))
  if uyu:
    for i in range(3):u=((t*.5+i/3)%1);yazi(c,'z',46+u*46+8*math.sin(u*7),by-30-u*90,FG7,22+22*u,P(C(255,255,255,(1-u)*min(1,u*5))))
  c.restore()
_kam=None
def kam_kur():
  global _kam;cx,cy=[],[];x,y,*_=konum(0);y-=0
  for k in range(int(BIT*FPS)+2):
    t=k/FPS;a,b,*_=konum(min(t,DUS[0]));i=int(round(cubuk(t)));b=ust(min(SON,i+1))*.5+ust(i)*.5;x+=(a-x)*.10;y+=(b-y)*.07;cx.append(x);cy.append(y)
  _kam=(cx,cy)
kam_kur()
def kare(t):
  s=skia.Surface(W,H);c=s.getCanvas();g1,g2,dg=gok(t);k=min(len(_kam[0])-1,int(t*FPS));KX,KY=_kam[0][k],_kam[1][k];q=t*FPS-int(t*FPS)
  p=skia.Paint(Shader=skia.GradientShader.MakeLinear([skia.Point(0,0),skia.Point(0,1500)],[C(*g1).toColor(),C(*g2).toColor()]));c.drawPaint(p);ge=ss(12.2,13.8,t)*(1-ss(21.5,24.2,t))
  for x,y,r,f in YL:
    if ge>0:c.drawCircle(x,y,r,P(C(255,248,226,ge*(.5+.4*math.sin(t*1.7+f)))))
  # güneş ve ay kâğıt daire
  def dai(x,y,r,col):p=P(C(*col));p.setImageFilter(GOL(26,0,.25));c.drawCircle(x,y,r,p)
  gy=lerp(640,1500,ss(3,12,t));dai(790,gy,112,kar((255,244,206),(255,128,86),ss(4,10,t)))
  if t>12:my=lerp(1300,560,ss(12.2,16,t))+lerp(0,-900,ss(21,25,t));dai(270,my,82,(250,240,214));c.drawCircle(244,my-20,17,P(C(228,214,186)));c.drawCircle(298,my+26,24,P(C(228,214,186)))
  if t>22:dai(800,lerp(1700,900,ss(22,27,t)),120,(255,226,170))
  # kâğıt dağlar
  for i,(yol,tp) in enumerate(DG):
    pz=(.16,.30,.48)[i];col=kar(g2,dg,(.42,.70,.95)[i]);c.save();c.translate(-KX*pz+(0,-140,-260)[i],1290+i*110-KY*pz*.55);p=P(C(*col));p.setImageFilter(GOL(20,-6,.30));c.drawPath(yol,p);kr=P(C(*kar(col,(255,255,255),.55 if ge<.5 else .30)))
    for a,b in tp:
      if b<-.55*(620,470,330)[i]:m=skia.Path();m.moveTo(a,b);h=.22*(620,470,330)[i];m.lineTo(a+h*.72,b+h);m.lineTo(a+h*.32,b+h*.76);m.lineTo(a+h*.05,b+h*1.12);m.lineTo(a-h*.30,b+h*.74);m.lineTo(a-h*.70,b+h);m.close();c.drawPath(m,kr)
    c.restore()
  # ses dalgası çubukları
  oy=1250;OL=1.30;c.save();c.translate(500,oy);c.scale(OL,OL);c.translate(-KX,-KY);cb=cubuk(t)
  for i in range(N):
    x=X(i)-BG/2
    if not(-140<(x-KX)*OL+500<W+40):continue
    gec=max(0,min(1,(cb-i+.5)*3)) if t>3 else 0;col=kar(kar((228,222,238),(70,70,118),ge*.9),(255,132,96),gec);p=P(C(*col));p.setImageFilter(GOL(10,8,.34));bz=0
    if gec>0 and i>=int(cb)-0:bz=0
    c.drawRoundRect(skia.Rect.MakeXYWH(x,-HY[i],BG,HY[i]+2200),BG/2,BG/2,p)
    if ge>.05 and t>13.2 and gec<1.1:kk=ss(13.2,16,t)*(1-ss(23,25,t));c.save();q_=skia.Path();q_.addRoundRect(skia.Rect.MakeXYWH(x,-HY[i],BG,200),BG/2,BG/2);c.clipPath(q_,True);c.drawRect(skia.Rect.MakeXYWH(x,-HY[i],BG,30*kk),P(C(246,248,255)));c.restore()
  # zirve bayrağı
  x,y,hv,f=konum(t)
  if t>24.7:u=ss(24.8,25.3,t);c.save();c.translate(X(SON)+34,-HY[SON]+10);c.drawRoundRect(skia.Rect.MakeXYWH(-4,-190*u,8,190*u),4,4,P(C(120,72,44)));m=skia.Path();w=6*math.sin(t*6);m.moveTo(4,-186*u);m.lineTo(100,-160*u+w);m.lineTo(4,-128*u);m.close();p=P(C(255,214,92));p.setImageFilter(GOL(6,5,.3));c.drawPath(m,p);c.restore()
  dagci(c,x,y+4,t,hv,f);c.restore()
  # kar
  ks=ss(12.8,14,t)*(1-ss(23.8,25.4,t));rz=1+3*ss(20.6,22,t)*(1-ss(24,25,t))
  if ks>0:
    for a,b,r,hz,fz in KR:X_=((a*W*1.1-t*60*hz*rz+18*math.sin(t*1.4+fz)-KX*.25)%(W+60))-30;Y_=((b*H+t*150*hz*(1+.4*(rz-1))-KY*.25)%(H+40))-20;c.drawCircle(X_,Y_,r,P(C(255,255,255,ks*.85)))
  hap(c,t)
  sx,sy=500+(x-KX)*OL,oy+(y-KY)*OL
  for a,b,q_,n,h in SZ:
    if a<=t<b+.15:
      g=ss(a,a+.14,t)*(1-ss(b,b+.14,t));dy=(1-ss(a,a+.2,t))*14
      if q_=='d':balon(c,ML[n],sx,sy-330,sx,g,dy,'d')
      else:balon(c,ML[n],560,676,330,g,-dy,'b')
  a=np.array(s.makeImageSnapshot().toarray(colorType=skia.kBGRA_8888_ColorType))[...,:3].astype(np.float32);dd=ss(J-.2,J+.9,t)
  a*=KAG
  if dd>0:a=(a*(1-dd)+cv2.GaussianBlur(a,(0,0),12)*dd)*(1-.80*dd)
  if dd>0:
    im=skia.Image.fromarray(np.dstack([np.clip(a,0,255).astype(np.uint8),np.full((H,W),255,np.uint8)]).copy(),colorType=skia.kBGRA_8888_ColorType);s=skia.Surface(W,H);c=s.getCanvas();c.drawImage(im,0,0)
    def baslik(L,y,sz,g,dy=0):
      if g<=0:return
      for i,m in enumerate(L):yy=y+i*sz*1.12;p=skia.Paint(AntiAlias=True,Shader=skia.GradientShader.MakeLinear([skia.Point(0,y-sz*.8),skia.Point(0,y+(len(L)-1)*sz*1.12+sz*.1)],[C(255,246,236,g).toColor(),C(255,165,133,g).toColor()]));p.setImageFilter(GOL(12,4,.7*g));yazi(c,m,540,yy+dy,CT,sz,p)
    g1_=ss(J+.5,J+1.1,t)*(1-ss(J+2.9,J+3.3,t));g2_=ss(J+3.4,J+4,t);g3=ss(JNG+6.2,JNG+6.8,t);baslik(['Yüz yüze','anlatamadığını,'],660,108,g1_);baslik(['Kulis’e yaz.'],660,112,g2_)
    if g2_>0:
      [yazi(c,m,540,762+i*58,DM6,46,P(C(246,231,223,g2_))) for i,m in enumerate(('Takma adınla yazarsın,','gerçek adın görünmez.'))];c.saveLayerAlpha(None,int(255*g2_));c.save();c.clipRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(450,900,180,180),44,44),True);c.drawImageRect(LG,skia.Rect.MakeXYWH(450,900,180,180),skia.SamplingOptions(skia.CubicResampler.Mitchell()));c.restore();c.restore()
    baslik(['Herkesin bir kulisi var.'],1195,66,g3);a=np.array(s.makeImageSnapshot().toarray(colorType=skia.kBGRA_8888_ColorType))[...,:3].astype(np.float32)
  if t>BIT-.5:a*=max(0,(BIT-t)/.5)
  return np.clip(a,0,255).astype(np.uint8)
LG=skia.Image.open(O+'logo.png')
if __name__=='__main__':
  if sys.argv[1]=='k':
    T=[float(x) for x in sys.argv[2].split(',')];n=6;W_=np.zeros((768*((len(T)+n-1)//n),432*n,3),np.uint8)
    for i,t in enumerate(T):W_[i//n*768:i//n*768+768,i%n*432:i%n*432+432]=cv2.resize(kare(t),(432,768),interpolation=cv2.INTER_AREA)
    cv2.imwrite(sys.argv[3],W_)
  else:
    I,n=int(sys.argv[1]),int(sys.argv[2]);tot=int(BIT*FPS);a=tot*I//n;b=tot*(I+1)//n;p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1920','-r','30','-i','-','-c:v','libx264','-preset','medium','-crf','17','-pix_fmt','yuv420p',O+f'p{I}.mp4'],stdin=subprocess.PIPE)
    for k in range(a,b):p.stdin.write(kare(k/FPS).tobytes())
    p.stdin.close();p.wait()
