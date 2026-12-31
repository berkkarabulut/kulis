import sys;sys.path.insert(0,'/home/claude/kulis/pazarlama/reels/ortak')
from skiaort import *
from zaman import *
O='/home/claude/is/corap/';A={k:im(O+k+'.png') for k in 'sehir a k p g t m'.split()}
IP=680;G=780*1.06   # ip yüksekliği, görsel genişliği (3 birim)
B=G/3
def bub(k):return max([0]+[abs(math.sin((T_-a)/.15*math.pi)) for a,b,q,m,h in SZ if q==k and a<T_<a+.15*h])
def ip(x,t):return IP+34*math.sin((x+400)/2100*math.pi)+5*math.sin(t*1.5+x*.004)
def yuz(c,k,t,bx,by,kas,agz,kap,al=0):
  """k kişi; kas>0 çatık, <0 üzgün; kap göz kapağı 0..1"""
  s=B*.21;col=dict(a=(116,26,20),k=(116,26,20),p=(120,30,66),g=(46,60,78),t=(150,120,120))[k];ten=dict(a=(232,120,100),k=(232,120,100),p=(238,150,180),g=(120,138,156),t=(226,214,206))[k]
  kp=max(0,1-abs(((t+ord(k)*.37)%3.3)-1.5)/.09);kap=max(kap,kp)
  for u in(-1,1):
    ex=u*s*.92;c.save();c.translate(ex,0);w,h=s*.74,s*.84;q=skia.Path();q.addOval(skia.Rect.MakeXYWH(-w,-h,2*w,2*h));p=P(C(255,252,246));p.setImageFilter(GOL(6,4,.35));c.drawPath(q,p);c.save();c.clipPath(q,True);c.drawCircle(bx*w*.42,by*h*.42,s*.42,P(C(*dict(a=(70,130,90),k=(96,66,40),p=(60,110,170),g=(80,110,130),t=(110,90,70))[k])));c.drawCircle(bx*w*.42,by*h*.42,s*.25,P(C(22,14,16)));c.drawCircle(bx*w*.42-s*.14,by*h*.42-s*.16,s*.11,P(C(255,255,255)))
    if kap>.02:c.save();c.rotate(-u*kas*14);c.drawRect(skia.Rect.MakeXYWH(-2*w,-2*h,4*w,h+2*h*kap),P(C(*ten)));c.restore()
    c.restore();ey=-h+2*h*kap
    if k in 'apt':  # kirpik
      for j in range(3):a=(-.9+j*.45)*1;X=u*w*(.35+.32*j);Y=-h*math.sqrt(max(0,1-(X/w)**2)) if kap<.5 else h*.1;c.drawLine(X,Y,X+u*s*(.14+.06*j),Y-s*(.26-.04*j)*(1 if kap<.5 else -1),P(C(40,16,20),StrokeWidth=s*.09,StrokeCap=skia.Paint.kRound_Cap))
    kk=P(C(*col),Style=skia.Paint.kStroke_Style,StrokeWidth=s*(.24 if k in 'kg' else .15),StrokeCap=skia.Paint.kRound_Cap);y=-h-s*.42;c.drawLine(-u*w*.75,y+s*.34*kas,u*w*.8,y-s*.30*kas,kk);c.restore()
  if al>0:[c.drawOval(skia.Rect.MakeXYWH(u*s*1.45-s*.36,s*.62,s*.72,s*.42),P(C(255,90,90,.45*al))) for u in(-1,1)]
  my=s*1.42;ko=bub(k);ru=(200,24,44) if k in 'apt' else (96,34,36);pa=P(C(*ru),Style=skia.Paint.kStroke_Style,StrokeWidth=s*.17,StrokeCap=skia.Paint.kRound_Cap)
  if k=='k':q=skia.Path();q.moveTo(0,my-s*.42);q.cubicTo(s*.5,my-s*.62,s*.8,my-s*.2,s*1.05,my-s*.42);q.cubicTo(s*.8,my-s*.02,s*.3,my-s*.1,0,my-s*.28);q.cubicTo(-s*.3,my-s*.1,-s*.8,my-s*.02,-s*1.05,my-s*.42);q.cubicTo(-s*.8,my-s*.2,-s*.5,my-s*.62,0,my-s*.42);c.drawPath(q,P(C(60,24,20)))
  if ko>.15 or agz=='o':r=max(ko,.8 if agz=='o' else 0);c.drawOval(skia.Rect.MakeXYWH(-s*.34,my-s*.08,s*.68,s*(.14+.62*r)),P(C(*ru)));c.drawOval(skia.Rect.MakeXYWH(-s*.24,my+s*.02,s*.48,s*(.02+.46*r)),P(C(70,14,22)))
  elif agz=='gul':c.drawArc(skia.Rect.MakeXYWH(-s*.5,my-s*.42,s,s*.74),25,130,False,pa)
  elif agz=='uz':c.drawArc(skia.Rect.MakeXYWH(-s*.42,my+s*.06,s*.84,s*.6),205,130,False,pa)
  else:c.drawLine(-s*.3,my+s*.1,s*.3,my+s*.1,pa)
def hal(k,t):
  z=dict(bx=0,by=0,kas=0,agz='duz',kap=.12,al=0)
  if k=='t':z.update(bx=1 if t<9 or t>19 else .8,kas=.25,kap=.34)
  if k=='t' and 17.4<t<19.2:z.update(bx=0,by=-1,kas=-1,kap=.05,agz='o')
  if k=='a':
    if t<4.2:z.update(bx=.3,by=-.5,kas=-.6,agz='gul',kap=.05)
    elif t<7:z.update(bx=-1,kas=-.7,agz='uz')
    elif t<8.7:z.update(bx=1,kas=-.7,agz='gul',kap=0)
    elif t<10.4:z.update(bx=1,kas=-1,agz='o',kap=0)
    elif t<15.6:z.update(bx=1,kas=.8,agz='uz',kap=.2)
    elif t<17.5:z.update(bx=1 if t<16.6 else 0,kas=1.1,agz='o',kap=0)
    elif t<21.3:z.update(bx=1,kas=.9,agz='uz',kap=.25)
    elif t<23.4:z.update(bx=0,by=1,kas=-1,agz='uz',kap=.4)
    elif t<28.4:z.update(bx=1,kas=-.4,agz='duz' if t<25 else 'gul',kap=.1,al=ss(24.5,26,t))
    else:z.update(bx=1,by=-.1,kas=-.5,agz='gul',kap=.15,al=1)
  if k=='k':z.update(bx=-1,kas=-.9 if t<13.8 else -.6,agz='uz' if t<14 else 'gul',kap=.0 if t<10.6 else .2)
  if k=='k' and 12.6<t<14:z.update(bx=1,kap=0)
  if k=='p':z.update(bx=-1,kas=.5,agz='duz',kap=.35)
  if k=='g':z.update(bx=-1,by=-.1 if t>25 else .5,kas=-.8,agz='gul' if t>28.6 else 'duz',kap=.25,al=ss(25,26.5,t))
  return z
def yer(k,t):
  g=ss(*GEL,t);u=ss(*GIT,t);r=ss(*GRI,t);return dict(t=250,a=700,k=1120+1100*(1-g)+1300*u,p=1385+1100*(1-g)+1300*u,g=1105+1100*(1-r))[k]
def sal(k,t):
  v=0
  for a,b in((GEL,1),(GIT,1),(GRI,1)):
    if (k in 'kp' and a is not GRI) or (k=='g' and a is GRI):
      x0,x1=a;v+=(-11*math.sin(math.pi*min(1,max(0,(t-x0)/(x1-x0)))) if a is not GIT else 11*math.sin(math.pi*min(1,max(0,(t-x0)/(x1-x0)))))
      if t>x1:v+=9*math.exp(-(t-x1)*1.8)*math.sin((t-x1)*6)
  return v+2.0*math.sin(t*1.25+ord(k)*1.3)+(5*math.exp(-(t-15.8)*2)*math.sin((t-15.8)*22) if k=='a' and t>15.8 else 0)
def kam(t):
  """dünya x merkezi, yakınlık, dünya y"""
  X=[(0,470),(6.8,470),(8.6,1010),(19.4,1010),(21.0,1010),(22.6,900),(40,900)];x=470
  for (a,u),(b,v) in zip(X,X[1:]):
    if a<=t<=b:x=lerp(u,v,ss(a,b,t))
  for a,b,k in YAK:
    if a<=t<b:return yer(k,t)+(0 if k!='t' else 0),(1.95 if k!='t' else 1.35)*(1+.05*(t-a)),True
  return x,1.0+(.04*ss(23,29,t)),False
def cis(c,k,t):
  x=yer(k,t);y=ip(x,t)
  if not -500<x<2600:return
  i=A[k];sc=G/i.width();c.save();c.translate(x,y);c.rotate(sal(k,t));oy=.0
  # görselde ip noktası: üst kenar (z=0) → y = (650/2 - 1.05*260)/260 birim
  ust=(325-1.05*260)/260*B;p=skia.Paint();p.setImageFilter(GOL(18,14,.28));c.save();c.scale(sc,sc);c.drawImage(i,-i.width()/2,-ust/sc-6/sc,SO,p);c.restore()
  for u in((0,) if k!='t' else (-.72,.72)):m=A['m'];w=66;c.drawImageRect(m,skia.Rect.MakeXYWH(u*B-w/2,-w*1.0,w,w*2),SO)
  fy=dict(t=.72).get(k,.78)*B;fo={'a':.0,'k':.0,'p':.0,'g':.0,'t':0}[k];c.translate(fo*B,fy);s=1.0 if k!='t' else 1.25;c.scale(s,s);yuz(c,k,t,**hal(k,t));c.restore()
def kare(t):
  global T_;T_=t;s=skia.Surface(W,H);c=s.getCanvas();cx,z,ya=kam(t);i=A['sehir'];h=H*1.04;w=i.width()*h/i.height();px=540-w/2-(cx-800)*.22
  if ya:c.save();c.translate(540,900);c.scale(1.25,1.25);c.translate(-540,-900)
  c.drawImageRect(i,skia.Rect.MakeXYWH(px,-40,w,h),SO);ya and c.restore()
  c.save();oy=IP+.78*B if ya else 900;c.translate(540,900 if ya else 960);c.scale(z,z);c.translate(-cx,-(oy if ya else 960)+(0 if not ya else 0))
  ip_=skia.Path();ip_.moveTo(-600,ip(-600,t))
  for x in range(-600,3000,40):ip_.lineTo(x,ip(x,t))
  p=P(C(238,226,206),Style=skia.Paint.kStroke_Style,StrokeWidth=9);p.setImageFilter(GOL(5,5,.4));c.drawPath(ip_,p)
  if not(GIT[1]<t<GRI[0]) or 1:
    if t<GEL[0]+.5 or t>GIT[0]+.6 :  # boş mandal
      if t<GEL[0]+.2 or (GIT[0]+.8<t<GRI[0]+.7):x=1105 if t>10 else 1010;c.drawImageRect(A['m'],skia.Rect.MakeXYWH(x-33,ip(x,t)-66,66,132),SO)
  for k in 'tapkg':cis(c,k,t)
  c.restore()
  if ya and any(a<=t<b and k!='t' for a,b,k in YAK):  # pembe dizi vurgusu
    a0=[a for a,b,k in YAK if a<=t<b][0];f=math.exp(-(t-a0)*9);c.drawPaint(P(C(255,240,220,.75*f)));c.drawPaint(skia.Paint(Shader=skia.GradientShader.MakeRadial(skia.Point(540,900),1150,[C(0,0,0,0).toColor(),C(0,0,0,0).toColor(),C(60,0,14,.75).toColor()],[0,.45,1])))
  for a,b,k,m,h_ in SZ:
    if a<=t<b+.2:
      tt=min(t,b-.01);x_,z_,y_=kam(tt);X=540+(yer(k,tt)-x_)*z_;balon(c,m,max(270,min(810,X)),(600 if not y_ else 470),max(120,min(960,X)),1,t,a,b,58 if not y_ else 66)
  return kapanis(np.array(s.makeImageSnapshot().toarray(colorType=skia.kBGRA_8888_ColorType))[...,:3].astype(np.float32),t,J,JNG,BIT,['Adını söylemeden','tanış.'],['Kulis’e gel.'])
if __name__=='__main__':calis(kare,O,BIT)
