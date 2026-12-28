import sys;sys.path.insert(0,'../hikaye-gunluk')
from sahne import *
O='/tmp/h/p/';s,i=sys.argv[1][0],int(sys.argv[1][1]);S=int(sys.argv[2])
Y=lambda p:(675-p)/B
def P(xc,yc,w,h,m,z=.04,rot=0,**k):return kagit((X(xc),Y(yc),z),w/B,h/B,m,rot,**k)
def ka(f,r=.6,**k):return doku(mat(f,Roughness=r,Specular_IOR_Level=.3),O+f+'.png',**k)
kr=mat('kr',Metallic=1,Base_Color=(.86,.85,.84),Roughness=.13);al=mat('al',Metallic=1,Base_Color=(.95,.64,.28),Roughness=.2);ko=mat('ko',Base_Color=(.012,.012,.015),Roughness=.35)
def tel(x,y,f,rot=0,k=1.,z=.1):
  o1=kutu((X(x),Y(y),z),(350/B*k,625/B*k,.16),mat('tk',Base_Color=(.03,.03,.035),Metallic=.6,Roughness=.25),.07,rot);P(x,y,322*k,585*k,ka(f,.12,em=1.0),z+.085,rot,n=2);return o1
def sapka(x,y,rot,k=1.):
  m=mat('sp',Base_Color=(.10,.18,.62),Roughness=.3,Coat_Weight=.5);M=Matrix.Translation((X(x),Y(y),.62*k))@Matrix.Rotation(rot,4,'Z')@Matrix.Scale(k,4)
  o=sil((0,0,0),.62,1.75,m,b=0,r2=.02);o.matrix_world=M@Matrix.Rotation(-math.pi/2,4,'X')@Matrix.Rotation(.0,4,'X')
  for q in range(26):
    t=random.uniform(.08,.9);a=random.uniform(.15,3.0);r=.62*(1-t)+.02;p=top((0,0,0),.055,al if q%2 else mat('ks%d'%q,Base_Color=(.9,.12,.10),Roughness=.4),(1,1,.5));p.matrix_world=M@Matrix.Translation((r*math.cos(a),-.875+1.75*t,r*math.sin(a)))
  for q in range(60):
    a=random.uniform(0,6.28);e=random.uniform(-1,1);L=.26;v=(L*math.cos(a)*math.cos(e),.86+.12+L*math.sin(e)*.7,L*math.sin(a)*math.cos(e));o=boru([(0,.88,0),tuple(c*.6+(.88*.4 if j==1 else 0) for j,c in enumerate(v)),v],.016,al);o.matrix_world=M
def mikro(x,y,rot):
  M=Matrix.Translation((X(x),Y(y),.42))@Matrix.Rotation(rot,4,'Z');g=mat('mg',Base_Color=(.03,.03,.035),Roughness=.3,Coat_Weight=.4)
  for py,L,r1,r2,m in((-.65,2.5,.20,.31,g),(.60,.18,.34,.34,al),):
    o=sil((0,0,0),r1,L,m,b=.03,r2=r2);o.matrix_world=M@Matrix.Translation((0,py,0))@Matrix.Rotation(-math.pi/2,4,'X')
  t=top((0,0,0),.50,mat('ms',Metallic=1,Base_Color=(.35,.35,.37),Roughness=.35));t.matrix_world=M@Matrix.Translation((0,1.05,0))
  bpy.ops.mesh.primitive_ico_sphere_add(radius=.515,subdivisions=4);o=bpy.context.object;q=o.modifiers.new('w','WIREFRAME');q.thickness=.022;o.data.materials.append(kr);o.matrix_world=M@Matrix.Translation((0,1.05,0))
def anahtar(x,y,rot,k=1.):
  M=Matrix.Translation((X(x),Y(y),.16))@Matrix.Rotation(rot,4,'Z')@Matrix.Scale(k,4)
  L=[halka((0,0,0),.42,.10,al),kutu((0,0,0),(.17,1.75,.14),al,.03),kutu((0,0,0),(.34,.16,.12),al,.02),kutu((0,0,0),(.26,.14,.12),al,.02),halka((0,0,0),.33,.03,kr)]
  for o,t in zip(L,((0,.85,0),(0,-.42,0),(.22,-1.15,0),(.18,-.85,0),(.12,1.45,.05))):o.matrix_world=M@Matrix.Translation(t)
if s=='A':
  R=[((.16,.018,.022),(.22,.028,.03)),((.055,.045,.13),(.08,.065,.18)),((.30,.12,.02),(.40,.17,.035)),((.24,.055,.03),(.32,.08,.045)),((.015,.09,.115),(.025,.125,.155)),((.045,.095,.035),(.065,.13,.05)),((.030,.012,.022),(.050,.018,.032))][i]
  ah=lambda n:gur(mat(n,Roughness=.42,Coat_Weight=.25),2.2,R[0],R[1],.10,olc=(5,.35,1),bs=7)
  kutu((0,0,-.4),(14,18,.5),ah('k'),0)
  # kapı aynaları
  for yy in(-2.9,2.9):
    for g,z in((0,.02),(.16,-.02)):kutu((0,yy,-.13+z),(4.9-g*2,5.4-g*2,.10),ah('k%s%s'%(yy,g)),.06)
  kx,ky=0,Y(275)
  sil((kx,ky,.02),.62,.10,al,b=.04);sil((kx,ky,.35),.20,.65,al,b=.02);P(540,115+560,660,1120,ka(f'At{i}',.55,alfa=True),.30,.0,dal=.03)
  top((kx,ky,.86),.44,al,(1,1,.72));halka((kx,ky,.80),.40,.03,al)
  isikler(.9);cikar(O+f'A{i}-z.png',S,poz=.35,h=1350)
if s=='B':
  c=[((.10,.05,.17),(.15,.08,.24)),((.02,.10,.16),(.03,.14,.22)),((.16,.05,.05),(.22,.075,.07)),((.03,.12,.09),(.045,.165,.125)),((.12,.05,.13),(.17,.075,.18)),((.15,.08,.02),(.21,.115,.03)),((.035,.022,.055),(.055,.035,.08))][i]
  kutu((0,0,-.3),(14,18,.5),gur(mat('z',Roughness=.7),2,c[0],c[1],.15,bs=14),0)
  dy=60 if i==0 else (-60 if i==6 else 0)
  ba=mat('ba',Base_Color=(.86,.85,.92),Roughness=.18,Coat_Weight=.8);w=860
  o=kutu((0,Y(270+dy),.22),(w/B,215/B,.42),ba,.19);o.modifiers['b'].segments=10
  q=kutu((X(185),Y(372+dy),.16),(.42,.42,.28),ba,.10,.78);P(540,270+dy,820,230,ka(f'Bm{i}',.4,alfa=True),.435,n=2)
  lx,ly=X(520),Y(800+dy);R=338/B
  P(520,800+dy,660,660,ka(f'Bl{i}',.5,alfa=True),.34,n=2);sil((lx,ly,.18),R,.28,mat('ic',Base_Color=(.8,.7,.55),Roughness=.6),b=0)
  halka((lx,ly,.40),R+.05,.115,al);halka((lx,ly,.50),R-.03,.03,kr)
  a=-.80;M=Matrix.Translation((lx,ly,.36))@Matrix.Rotation(a,4,'Z');ah=gur(mat('ah',Roughness=.3,Coat_Weight=.6),3,(.10,.025,.012),(.20,.055,.025),.05,olc=(.4,5,5))
  for px,L,r1,r2,m in((R+.30,.45,.12,.12,al),(R+1.45,1.95,.17,.23,ah),(R+2.45,.12,.24,.24,al)):
    o=sil((0,0,0),r1,L,m,b=.03,r2=r2);o.matrix_world=M@Matrix.Translation((px,0,0))@Matrix.Rotation(math.pi/2,4,'Y')
  gl=mat('gl',Base_Color=(1,1,1),Roughness=.0,Alpha=.05,Coat_Weight=1)
  isikler(.85);cikar(O+f'B{i}-z.png',S,poz=.4,h=1350)
if s=='C':
  kutu((0,0,-.6),(14,18,.5),gur(mat('d',Roughness=.8),1.4,(.13,.125,.12),(.20,.19,.18),.4,bs=12,det=9),0)
  kc=(.010,.11,.045) if i==6 else (.36,.010,.010);km=mat('km',Base_Color=kc,Roughness=.28,Coat_Weight=.6)
  y0=Y(655);W,Hh=5.05,6.0
  for l,z in(((0,y0+Hh/2-.12,.1),(W,.26,1.0)),((0,y0-Hh/2+.12,.1),(W,.26,1.0)),((-W/2+.12,y0,.1),(.26,Hh,1.0)),((W/2-.12,y0,.1),(.26,Hh,1.0))):kutu(l,z,km,.05)
  kutu((0,y0,-.33),(W-.2,Hh-.2,.06),mat('ar',Base_Color=(.05,.045,.05),Roughness=.7),0)
  P(540,175,880,154,ka(f'Cu{i}',.4),.45,n=2);kutu((0,Y(175),.38),(4.62,.86,.12),kr,.03);P(540,1105,880,194,ka(f'Ca{i}',.5),.45,n=2);kutu((0,Y(1105),.38),(4.62,1.07,.12),kr,.03)
  if i==0:tel(540,635,'tel',.10,1.12,-.05)
  else:
    bc=(.95,.33,.16) if i==6 else (.06,.17,.62);bm=mat('bm',Base_Color=bc,Roughness=.22,Coat_Weight=.7,Emission_Color=(*bc,1),Emission_Strength=.25)
    o=kutu((0,Y(625),-.05),(700/B,320/B,.36),bm,.17);o.modifiers['b'].segments=10;kutu((X(835),Y(775),-.10),(.42,.42,.24),bm,.09,.78);P(540,625,640,270,ka(f'Cm{i}',.4,alfa=True),.14,n=2)
  l=bpy.data.lights.new('l','AREA');l.energy=75;l.size=3;l.color=(1,.86,.7);q=bpy.data.objects.new('l',l);q.location=(0,y0+2.3,.35);q.rotation_euler=(-.9,0,0);sc.collection.objects.link(q)
  # cam ve üstünde ışık çizgileri
  cz=mat('cz',Base_Color=(1,1,1),Roughness=.4,Alpha=.085)
  for x,w in((-.95,.42),(-.35,.13)):
    o=kagit((x,y0+.1,.36),w,5.6,cz,-.42,n=2);o.visible_shadow=False
  for sx in(-1,1):
    for sy in(-1,1):sil((sx*(W/2-.12),y0+sy*(Hh/2-.12),.62),.07,.05,kr,b=.015)
  isikler(.8);cikar(O+f'C{i}-z.png',S,poz=.42,h=1350)
if s=='D':
  kutu((0,0,-.3),(14,18,.5),gur(mat('z',Roughness=.5),1.8,(.045,.20,.23),(.065,.26,.29),.06,olc=(1,1,1),bs=20),0)
  dy=70 if i==0 else (-25 if i==6 else 0)
  ic=lambda y:y+dy
  if i==0:sapka(330,ic(560),.35,.78);tel(560,ic(590),'tel2',-.12,.62);anahtar(800,ic(600),-.35,.72)
  if i==1:tel(540,ic(850),'tel2',.16,1.02)
  if i==2:sapka(540,ic(880),.35,1.25)
  if i==3:mikro(560,ic(880),.75)
  if i==4:anahtar(540,ic(850),.9,1.25)
  if i==5:
    ah=gur(mat('ah',Roughness=.4,Coat_Weight=.3),3,(.62,.38,.17),(.75,.50,.25),.08,olc=(.5,5,1));sil((X(540),Y(ic(850)),.22),.98,.44,ah,b=.10);P(540,ic(850),300,300,ka('pul',.6,alfa=True),.452,.25,n=2);halka((X(540),Y(ic(850)),.44),.80,.02,mat('hk',Base_Color=(.35,.04,.02),Roughness=.5))
  # poşet: gövde (yarı saydam, buruşuk), etiket üstte
  yb,h=(740,860) if i==0 else ((ic(645),1070) if i==6 else (ic(672),1125))
  ps=mat('ps',Base_Color=(.93,.96,1),Roughness=.13,Alpha=.035,Coat_Weight=1,Coat_Roughness=.05);nt=ps.node_tree;n=nt.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=.75;n.inputs['Detail'].default_value=1.2;n.inputs['Distortion'].default_value=.5;tc=nt.nodes.new('ShaderNodeTexCoord');bu=nt.nodes.new('ShaderNodeBump');bu.inputs['Strength'].default_value=1;bu.inputs['Distance'].default_value=.30;nt.links.new(tc.outputs['Object'],n.inputs[0]);nt.links.new(n.outputs[0],bu.inputs['Height']);b_=nt.nodes['Principled BSDF'];nt.links.new(bu.outputs[0],b_.inputs['Normal']);nt.links.new(bu.outputs[0],b_.inputs['Coat Normal'])
  o=kagit((0,Y(yb),1.95),900/B,h/B,ps,n=4);o.visible_shadow=False
  kn=mat('kn',Base_Color=(.95,.97,1),Roughness=.2,Alpha=.55)
  for x in(-1,1):kutu((x*450/B,Y(yb),1.95),(.05,h/B,.05),kn,.01)
  for y in(-1,1):kutu((0,Y(yb+y*h/2),1.95),(900/B,.05,.05),kn,.01)
  if i:P(540,ic(330),860,390,ka(f'De{i}',.5),2.02,n=2);kutu((0,Y(ic(118)),2.0),(860/B,.12,.05),mat('fr',Base_Color=(.75,.06,.04),Roughness=.3),.02)
  else:P(540,995,860,390,ka('De0',.5),2.02,n=2);kutu((0,Y(330),2.0),(860/B,.12,.05),mat('fr',Base_Color=(.75,.06,.04),Roughness=.3),.02)
  cz=mat('cz',Base_Color=(1,1,1),Roughness=.4,Alpha=.13)
  for x,w in((1.35,.34),(1.80,.10)):
    y1=(560 if i==0 else (ic(860) if i==6 else ic(910)));o=kagit((x,Y(y1),1.96),w,(380 if i==0 else (520 if i==6 else 640))/B,cz,-.30,n=2);o.visible_shadow=False
  isikler(.8);cikar(O+f'D{i}-z.png',S,poz=.35,h=1350)
