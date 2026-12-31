import sys;from sahne import *
O='/tmp/h/o/';n=sys.argv[1];S=int(sys.argv[2]) if len(sys.argv)>2 else 90
def P(xc,yc,w,h,m,z=.04,rot=0,**k):return kagit((X(xc),Y(yc),z),w/B,h/B,m,rot,**k)
ka=lambda f,r=.62,**k:doku(mat(f,Roughness=r,Specular_IOR_Level=.3),O+f+'.png',**k)
kr=mat('kr',Metallic=1,Base_Color=(.86,.85,.84),Roughness=.14)
if n=='1':
  ku=gur(mat('ku',Roughness=.9,Sheen_Weight=.5),1.4,(.30,.34,.42),(.38,.42,.50),.1,bs=60)
  o=kagit((0,0,-.2),13,17,ku,n=150)
  for v in o.data.vertices:x,y=v.co.x,v.co.y;v.co.z=.34*noise.noise(Vector((x*.35,y*.30,1)))+.16*abs(noise.noise(Vector((x*.8+y*.5,y*.35,4))))-.25
  cx,cy=X(520),Y(960);k=mat('k',Base_Color=(.62,.035,.03),Roughness=.22,Coat_Weight=.7)
  for s in(-1,1):
    a=math.radians(s*33);top((cx+2.05*math.sin(a),cy+2.05*math.cos(a),.45),.62,kr,(1,.62,1),(0,0,-a));sil((cx+.9*s,cy-1.95,.35),.12,.7,kr,(math.pi/2,0,s*.45),b=.04,r2=.07)
  boru([(cx-.5,cy+1.95,.5),(cx-.35,cy+2.65,.5),(cx+.35,cy+2.65,.5),(cx+.5,cy+1.95,.5)],.07,kr)
  sil((cx,cy,.45),1.98,.9,k,b=.18);halka((cx,cy,.92),1.80,.09,kr);P(520,960,672,672,ka('kadran',.5,alfa=True),.915,n=2)
  si=mat('si',Base_Color=(.02,.015,.015),Roughness=.35)
  for deg,L,w in((13+20/60,.85,.13),(20/60*12,1.30,.085)):
    a=math.radians(90-deg*30);kutu((cx+L*.42*math.cos(a),cy+L*.42*math.sin(a),.99),(L*1.15,w,.04),si,.015,a)
  sil((cx,cy,1.03),.10,.08,mat('gb',Base_Color=(.8,.08,.05),Roughness=.3),b=.02)
  o=P(800,1235,380,380,ka('not',.8),1.02,-.10,n=40)
  for v in o.data.vertices:v.co.z+=max(0,-v.co.y/2+.1)**2*.35
  isikler(1.0);cikar(O+'01-1-uyanis-z.png',S,poz=.35)
if n=='2':
  ah=gur(mat('ah',Roughness=.5),1.1,(.17,.085,.04),(.27,.15,.075),.12,olc=(5,.35,1),bs=9);kutu((0,0,-.4),(14,18,.5),ah,0)
  kk=mat('kk',Base_Color=(.76,.10,.006),Roughness=.4);kutu((0,Y(985),.45),(4.45,5.85,1.1),kk,.05,.0);P(540,985,790,1053,ka('bos',.55),1.008,0,n=2)
  kalem(X(905),Y(1470),1.05,(.03,.03,.035),2.7)
  for i in range(16):
    a=random.uniform(0,6.28);px,py=random.choice(((random.uniform(20,120),random.uniform(1100,1700)),(random.uniform(960,1060),random.uniform(500,1000))));halka((X(px),Y(py),.0),.13,.05,mat('mi%d'%i,Base_Color=(.62,.33,.10),Roughness=.7),(random.uniform(-.4,.4),random.uniform(-.4,.4),0))
  isikler(.95);cikar(O+'01-2-bos-etiket-z.png',S,poz=.4)
if n=='3':
  kutu((0,0,-.4),(14,18,.5),gur(mat('d',Roughness=.65),1.5,(.020,.060,.055),(.035,.090,.080),.15,bs=18),0)
  P(540,945,880,1136,ka('kazi',.38,alfa=True),.06,.0,n=60,dal=.0)
  al=mat('al',Base_Color=(1,.66,.26),Metallic=1,Roughness=.24);sil((X(935),Y(1500),.10),.42,.09,al,b=.03);halka((X(935),Y(1500),.15),.35,.025,al)
  gt=mat('gt',Base_Color=(.45,.44,.43),Roughness=.6,Metallic=.5)
  for i in range(110):
    x=540+random.gauss(0,330);y=random.gauss(1500,28);x=x if x>860 or x<150 else random.choice((random.uniform(880,1060),random.uniform(20,130)));kutu((X(x),Y(y),.075),(random.uniform(.02,.12),random.uniform(.01,.035),.01),gt,0,random.uniform(0,3))
  isikler(.95);cikar(O+'01-3-kazi-z.png',S,poz=.4)
if n=='4':
  # önden görünüş: gece penceresi, denizlikte kavanoz
  gz=mat('gz',Base_Color=(0,0,0),Emission_Color=(.012,.018,.05,1),Emission_Strength=1);kutu((0,0,-6),(20,20,.1),gz,0)
  for i in range(70):
    c=random.choice([(1,.55,.22),(1,.40,.18),(1,.75,.45),(.6,.7,1)]);top((random.uniform(-4,4),random.uniform(-2.2,1.9),-5.5),random.uniform(.05,.13),mat('b%d'%i,Base_Color=(0,0,0),Emission_Color=(*c,1),Emission_Strength=random.uniform(.9,2.6)))
  ce=mat('ce',Base_Color=(.14,.07,.05),Roughness=.5)
  kutu((0,Y(1420),.2),(12,.28,4.4),ce,.05);kutu((-1.9,2,-2),(.16,14,.25),ce,.03);kutu((1.9,2,-2),(.16,14,.25),ce,.03);kutu((0,Y(610),-2),(8,.16,.25),ce,.03)
  R,hh=1.12,2.5;y0=Y(1420)+.14;cam=mat('cam',Base_Color=(.96,.98,1),Roughness=.02,Transmission_Weight=1,IOR=1.18)
  sil((0,y0+hh/2,.6),R,hh,cam,(math.pi/2,0,0),b=.22).visible_shadow=False;sil((0,y0+hh+.16,.6),R*.88,.34,gur(mat('kap',Metallic=.7,Roughness=.4),5,(.35,.20,.08),(.70,.45,.2),.2),(math.pi/2,0,0),b=.05)
  o=P(540,1000,300,208,ka('sir',.85),.75,0,n=30);o.location=(0,y0+1.06,.6);o.rotation_euler=(0,.18,.10)
  for v in o.data.vertices:v.co.z+=.10*v.co.x**2
  l=bpy.data.lights.new('l','POINT');l.energy=34;l.color=(1,.62,.32);l.shadow_soft_size=.25;q=bpy.data.objects.new('l',l);q.location=(0,y0+.35,1.15);q.visible_camera=False;q.visible_transmission=False;q.visible_glossy=False;sc.collection.objects.link(q)
  isik((-3.5,3.5,6),(0,-1.5,.5),260,(1,.70,.5),1.4);isik((4,1,4),(0,-1.5,.5),90,(.55,.65,1),2);cikar(O+'01-4-kavanoz-z.png',S,dunya=(.012,.014,.03),poz=.55)
