import sys;from sahne import *
O='/tmp/h/o/';n=sys.argv[1];S=int(sys.argv[2]) if len(sys.argv)>2 else 90
def P(xc,yc,w,h,m,z=.04,rot=0,**k):return kagit((X(xc),Y(yc),z),w/B,h/B,m,rot,**k)
ka=lambda f,r=.62,**k:doku(mat(f,Roughness=r,Specular_IOR_Level=.3),O+f+'.png',**k)
kr=mat('kr',Metallic=1,Base_Color=(.86,.85,.84),Roughness=.14);al=mat('al',Metallic=1,Base_Color=(.92,.64,.26),Roughness=.22)
if n=='1':
  # kot ceket, cep, düğme, yaka etiketi
  de=gur(mat('de',Roughness=.95,Sheen_Weight=.3),2.2,(.035,.065,.14),(.075,.12,.22),.1,bs=5);nt=de.node_tree;tc=nt.nodes.new('ShaderNodeTexCoord');w=nt.nodes.new('ShaderNodeTexWave');w.bands_direction='DIAGONAL';w.inputs['Scale'].default_value=16;w.inputs['Distortion'].default_value=.4;bu=nt.nodes.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.45;bu.inputs['Distance'].default_value=.02;nt.links.new(tc.outputs['Object'],w.inputs[0]);nt.links.new(w.outputs[0],bu.inputs['Height']);nt.links.new(bu.outputs[0],nt.nodes['Principled BSDF'].inputs['Normal'])
  o=kagit((0,0,0),13,17,de,n=150)
  for v in o.data.vertices:x,y=v.co.x,v.co.y;v.co.z=.10*noise.noise(Vector((x*.5+y*.3,y*.35,3)))-.03
  di=mat('di',Base_Color=(.80,.38,.10),Roughness=.7)
  def dik(P0,P1):
    P0,P1=Vector(P0),Vector(P1);u=(P1-P0);k=int(u.length/.16)
    for i in range(k):q=P0+u*((i+.5)/k);kutu((q.x,q.y,.17+.10*noise.noise(Vector((q.x*.5+q.y*.3,q.y*.35,3)))),(.10,.028,.03),di,.01,math.atan2(u.y,u.x))
  kutu((X(985),0,.06),(1.0,17,.16),de,.06)
  for x in(905,1062):dik((X(x),5,0),(X(x),-5,0))
  for y in(300,1330,1840):sil((X(985),Y(y),.20),.21,.10,al,b=.04);halka((X(985),Y(y),.25),.15,.03,al);sil((X(985),Y(y),.25),.05,.05,al)
  q=[(60,1180),(830,1180),(830,1260),(445,1370),(60,1260),(60,1180)]
  bpy.ops.mesh.primitive_plane_add(size=1);bpy.data.objects.remove(bpy.context.object)
  me=bpy.data.meshes.new('kp');me.from_pydata([(X(a),Y(b),.13) for a,b in q[:-1]],[],[(4,3,2,1,0)]);o=bpy.data.objects.new('kp',me);sc.collection.objects.link(o);me.materials.append(de);k=o.modifiers.new('s','SOLIDIFY');k.thickness=.08;k=o.modifiers.new('b','BEVEL');k.width=.03;k.segments=3
  for dy in(0,-16):[dik((X(a+(14 if a<400 else -14 if a>500 else 0)),Y(b+dy-10),0),(X(c+(14 if c<400 else -14 if c>500 else 0)),Y(d_+dy-10),0)) for (a,b),(c,d_) in(((830,1255),(445,1364)),((445,1364),(60,1255)))]
  sil((X(445),Y(1310),.22),.19,.10,al,b=.04)
  P(500,840,740,518,ka('d-yaka',.55,alfa=True),.17,.05,n=50,dal=.05)
  isikler(1.05);cikar(O+'04-1-yaka-z.png',S,poz=.45)
if n=='2':
  kutu((0,0,-.4),(14,18,.5),gur(mat('d',Roughness=.7),1.5,(.045,.06,.065),(.075,.10,.105),.1,bs=26),0)
  g=mat('g',Base_Color=(.045,.045,.055),Roughness=.35,Coat_Weight=.3);cx,cy=X(540),Y(960)
  kutu((cx,cy,.18),(4.75,3.05,.42),g,.12);kutu((cx,cy-1.22,.30),(3.3,.62,.34),g,.05)
  P(540,868,770,289,ka('d-kas',.7,alfa=True),.40,0,n=2)
  pe=mat('pe',Base_Color=(.012,.010,.012),Roughness=.08,Coat_Weight=1);kutu((cx,cy-.47,.385),(2.7,.62,.05),mat('cr',Base_Color=(.70,.17,.09),Roughness=.45),.10);kutu((cx,cy-.47,.40),(1.15,.40,.05),pe,.04)
  for s,R in((-1,.30),(1,.22)):
    q=cx+s*.98;sil((q,cy-.47,.412),.235,.05,mat('by',Base_Color=(.88,.85,.80),Roughness=.35),b=.01);sil((q,cy-.47,.44),.12,.03,pe,b=0);[kutu((q+.135*math.cos(a),cy-.47+.135*math.sin(a),.445),(.10,.045,.03),mat('by2',Base_Color=(.88,.85,.80),Roughness=.35),.005,a) for a in [i*math.pi/3+s*.2 for i in range(6)]]
  for x in(-2.18,2.18):
    for y in(-1.35,1.35):sil((cx+x,cy+y,.395),.085,.04,kr,b=.01);kutu((cx+x,cy+y,.418),(.11,.022,.01),pe,0,.6)
  for x in(-1.15,-.4,.4,1.15):sil((cx+x,cy-1.25,.47),.085,.03,pe,b=0)
  # dışarı fırlamış bant
  bt=mat('bt',Base_Color=(.05,.022,.014),Roughness=.18,Coat_Weight=.6);random.seed(12)
  def bant(P_):
    c=bpy.data.curves.new('b','CURVE');c.dimensions='3D';c.extrude=.055;c.bevel_depth=.003;c.resolution_u=18;s=c.splines.new('NURBS');s.points.add(len(P_)-1)
    for i,p in enumerate(P_):s.points[i].co=(*p,1);s.points[i].tilt=.9*math.sin(i*1.3)
    s.use_endpoint_u=True;s.order_u=4;o=bpy.data.objects.new('b',c);c.materials.append(bt);sc.collection.objects.link(o)
  P_=[(cx+.4,cy-1.5,.3),(cx+.45,cy-1.75,.15)]
  for i in range(34):a=i*.82;P_.append((X(560+i*13)+.42*math.cos(a)*(1+.5*random.random()),Y(1392)+.30*math.sin(a)*(1+.4*random.random())+.03*i*(1 if i>20 else 0),.06+.10*random.random()))
  P_+=[(X(1060),Y(1150),.08),(X(1100),Y(1000),.05)];bant(P_)
  kalem(X(225),Y(600),-.35,(.62,.05,.04),2.6)
  isikler(1.0);cikar(O+'04-2-kaset-z.png',S,poz=.45)
if n=='3':
  ah=gur(mat('ah',Roughness=.5),1.1,(.12,.060,.030),(.20,.108,.055),.12,olc=(5,.35,1),bs=9);kutu((0,0,-.4),(14,18,.5),ah,0)
  by=mat('by',Base_Color=(.80,.78,.74),Roughness=.35);ko=mat('ko',Base_Color=(.01,.01,.012),Roughness=.6);x0=X(330)
  kutu((x0,Y(980),.18),(1.35,5.75,.5),by,.16);boru([(x0-.5,Y(500),.18),(x0-.9,Y(500),.14),(x0-1.3,Y(520),.09),(x0-1.7,Y(640),.08),(x0-2.6,Y(760),.08)],.085,by)
  kutu((x0,Y(465),.46),(.42,.26,.10),mat('sv',Base_Color=(.9,.10,.03),Roughness=.3,Emission_Color=(1,.10,.02,1),Emission_Strength=1.2),.04)
  RK=[(.90,.90,.92),(.03,.03,.035),(.86,.30,.18),(.10,.26,.50)]
  for i in range(4):
    y=Y(650+i*225);sil((x0,y,.43),.50,.05,mat('ic',Base_Color=(.62,.60,.57),Roughness=.5),b=.02);[sil((x0+s*.17,y,.46),.045,.03,ko,b=0) for s in(-1,1)]
    m=mat('f%d'%i,Base_Color=RK[i],Roughness=.3,Coat_Weight=.4);kutu((x0,y,.75),(.62,.62,.62),m,.12)
    boru([(x0+.25,y,.85),(x0+.75,y+.05,.80),(x0+1.1,y+.50,.10),(X(620),y+.62,.07),(X(840),y+.55+.05*i,.07),(X(1000),y+.30,.07),(X(1190),y+.45,.07)],.045,m)
    P(745,650+i*225+12,470,214,ka('d-p%d'%i,.8),.16,(.03,-.025,.02,-.03)[i],n=20,dal=.03)
  isikler(1.0);cikar(O+'04-3-priz-z.png',S,poz=.4)
if n=='4':
  ms=gur(mat('ms',Roughness=.4),1.1,(.050,.022,.020),(.095,.042,.034),.1,olc=(.35,5,1),bs=9);kutu((0,0,-.4),(14,18,.5),ms,0)
  P(520,1195,720,530,ka('d-is',.85),.05,-.05,n=60,dal=.05);kalem(X(930),Y(1330),.75,(.02,.03,.05),2.6)
  # kulaklık
  de=gur(mat('de',Roughness=.45,Coat_Weight=.2),7,(.20,.075,.03),(.33,.13,.05),.3,bs=50);sy=mat('sy',Base_Color=(.02,.02,.024),Roughness=.4);cx,cy=X(560),Y(770)
  Q=[(cx+1.72*math.cos(a),cy+.15+1.45*math.sin(a),.55) for a in [math.pi*i/14 for i in range(15)]];boru(Q,.13,de);boru([(x,y,z-.02) for x,y,z in Q],.09,kr)
  for s in(-1,1):
    q=(cx+s*1.72,cy-.12,.42);[sil((q[0]+dx,q[1],q[2]),r,h,m,(0,math.pi/2,0),b=.05) for dx,r,h,m in((0,.66,.34,sy),(s*.18,.58,.12,kr),(s*.25,.46,.06,sy),(-s*.24,.62,.22,de))]
  boru([(cx-1.75,cy-.75,.2),(cx-1.9,cy-1.5,.08),(X(120),Y(1250),.07),(X(80),Y(1500),.07),(X(230),Y(1650),.07),(X(120),Y(1850),.07),(X(-60),Y(1990),.07)],.04,sy)
  isik((-4,4,4.2),(0,.3,.2),560,(1,.62,.34),1.0);isik((5,1,3.5),(0,.4,.3),200,(1,.16,.10),1.4);isik((2,-6,5),(0,-1,0),130,(.5,.6,1),2);cikar(O+'04-4-istek-z.png',S,dunya=(.02,.015,.02),poz=.5)
