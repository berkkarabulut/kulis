import sys;from sahne import *
O='/tmp/h/o/';n=sys.argv[1];S=int(sys.argv[2]) if len(sys.argv)>2 else 90
def P(xc,yc,w,h,m,z=.04,rot=0,**k):return kagit((X(xc),Y(yc),z),w/B,h/B,m,rot,**k)
ka=lambda f,r=.62,**k:doku(mat(f,Roughness=r,Specular_IOR_Level=.3),O+f+'.png',**k)
kr=mat('kr',Metallic=1,Base_Color=(.86,.85,.84),Roughness=.14)
if n=='1':
  bu=gur(mat('bu',Roughness=.32,Coat_Weight=.6),2,(.045,.19,.20),(.06,.235,.245),.04,bs=40)
  kutu((0,Y(675)-4.2,-.3),(5.2,8.4,.7),bu,.22);kutu((0,Y(655)+3.0,-.3),(5.2,6.0,.7),bu,.22);kutu((0,0,-.7),(14,18,.3),mat('ar',Base_Color=(.10,.09,.10),Roughness=.8),0)
  boru([(X(150),Y(760),.05),(X(150),Y(770),.42),(X(150),Y(1240),.42),(X(150),Y(1250),.05)],.085,kr)
  o=P(570,990,470,506,ka('b-not',.85),.09,.045,n=40)
  for v in o.data.vertices:v.co.z+=max(0,-v.co.y-.5)**2*.10
  def mik(x,y,c,r=.17):sil((X(x),Y(y),.17),r,.14,mat('mk%d'%x,Base_Color=c,Roughness=.25,Coat_Weight=.7),b=.04)
  mik(570,765,(.75,.05,.04))
  # meyve mıknatısları ve magnet harfler
  for x,y,c,rr in((860,820,(.95,.50,.04),.24),(905,1180,(.85,.72,.06),.2)):top((X(x),Y(y),.14),rr,mat('me%d'%x,Base_Color=c,Roughness=.35,Coat_Weight=.4),(1,1,.5));top((X(x)+.10,Y(y)+rr*.95,.16),.09,mat('ya%d'%x,Base_Color=(.10,.35,.06),Roughness=.5),(1.5,.6,.3),(0,0,.5))
  for i,(t,x,y,a,c) in enumerate((('K',330,1385,.12,(.85,.10,.08)),('U',440,1395,-.08,(.10,.36,.80)),('L',545,1380,.06,(.95,.65,.05)),('İ',640,1392,-.05,(.12,.55,.22)),('S',735,1384,.10,(.75,.22,.60)))):
    cu=bpy.data.curves.new('t','FONT');cu.body=t;cu.size=.74;cu.extrude=.05;cu.bevel_depth=.022;cu.align_x='CENTER';cu.align_y='CENTER';cu.font=bpy.data.fonts.load('/home/claude/is/ortak/dm700.ttf');q=bpy.data.objects.new('t',cu);sc.collection.objects.link(q);q.location=(X(x),Y(y),.12);q.rotation_euler=(0,0,a);cu.materials.append(mat('hf%d'%i,Base_Color=c,Roughness=.3,Coat_Weight=.6))
  isikler(.95);cikar(O+'02-1-buzdolabi-z.png',S,poz=.3)
if n=='2':
  kutu((0,0,-.4),(14,18,.5),gur(mat('d',Roughness=.6),1.2,(.055,.075,.115),(.085,.115,.165),.1,bs=20),0)
  kutu((0,Y(985),-.03),(4.55,6.45,.14),gur(mat('kl',Roughness=.6),6,(.25,.13,.055),(.40,.23,.11),.25,bs=50),.08)
  P(540,1005,790,1094,ka('b-tut',.8),.055,0,n=60,dal=.02)
  kutu((0,Y(452),.10),(1.7,.42,.12),kr,.05);sil((0,Y(425),.20),.20,.16,kr,b=.05);halka((0,Y(392),.10),.20,.035,kr)
  kalem(X(985),Y(1290),1.35,(.02,.05,.20),2.6);cay(X(110),Y(1520),.52)
  isikler(.95);cikar(O+'02-2-tutanak-z.png',S,poz=.4)
if n=='3':
  kutu((0,0,-.5),(14,18,.5),gur(mat('d',Roughness=.7),1.6,(.10,.045,.03),(.17,.08,.05),.12,olc=(4,.4,1),bs=10),0)
  kt=gur(mat('kt',Roughness=.85),3,(.44,.29,.16),(.54,.37,.22),.08,bs=50);cx,cy=0,Y(985)
  kutu((cx,cy,-.16),(5.05,5.05,.06),kt,.02)
  for a in(-1,1):kutu((cx+a*2.5,cy,.06),(.07,5.05,.5),kt,.02);kutu((cx,cy+a*2.5,.06),(5.05,.07,.5),kt,.02)
  ha=gur(mat('ha',Roughness=.75),7,(.66,.36,.12),(.82,.52,.22),.5,bs=14);sil((cx,cy,-.02),2.25,.14,ha,b=.06);h_=halka((cx,cy,.06),2.12,.17,ha)
  for v in h_.data.vertices:v.co*=1+.018*noise.noise(v.co*2.2)
  pe=gur(mat('pe',Roughness=.42,Coat_Weight=.25),2.6,(.80,.36,.07),(.95,.70,.28),.5,bs=5,p=(.38,.60),dist=.06);sil((cx,cy,.06),2.02,.08,pe,b=.03)
  random.seed(9);su=gur(mat('su',Roughness=.35,Coat_Weight=.4),8,(.42,.045,.025),(.62,.10,.05),.3,bs=20)
  ME=[]
  while len(ME)<13:
    r=random.uniform(.35,1.72);a=random.uniform(0,6.28);p=(r*math.cos(a),r*math.sin(a))
    if all((p[0]-q[0])**2+(p[1]-q[1])**2>.52 for q in ME):ME.append(p);sil((cx+p[0],cy+p[1],.12),.27,.045,su,(random.uniform(-.07,.07),random.uniform(-.07,.07),0),b=.02)
  for i in range(16):r=1.85*math.sqrt(random.random());a=random.uniform(0,6.28);halka((cx+r*math.cos(a),cy+r*math.sin(a),.14),.085,.035,mat('zy',Base_Color=(.02,.02,.02),Roughness=.2) if i%2 else mat('bb',Base_Color=(.08,.28,.05),Roughness=.4),(random.uniform(-.3,.3),0,0))
  for i in range(8):q=kutu((cx,cy,.098),(4.05,.035,.012),mat('ke',Base_Color=(.22,.07,.02),Roughness=.8),0,i*math.pi/4) if i<4 else None
  for i,(x,y,a) in enumerate(((325,800,.10),(755,805,-.08),(345,1140,-.06),(745,1165,.07))):
    P(x,y,340,155,ka('b-p%d'%i,.7,alfa=True),.62,a,n=20,dal=.05);sil((X(x)-.0,Y(y),.30),.025,.6,mat('kd',Base_Color=(.7,.5,.3)),b=0)
  isikler(1);cikar(O+'02-3-pizza-z.png',S,poz=.4)
if n=='4':
  ca=gur(mat('ca',Roughness=.9,Sheen_Weight=.5),1.4,(.055,.075,.14),(.08,.105,.185),.12,bs=70);o=kagit((0,0,-.35),13,17,ca,n=170)
  for v in o.data.vertices:x,y=v.co.x,v.co.y;v.co.z=.38*noise.noise(Vector((x*.40+y*.2,y*.30,3)))+.20*abs(noise.noise(Vector((x*.6-y*.7,y*.3,8))))-.25-.5*math.exp(-((x)**2/5+(y+.1)**2/3))
  ku=mat('ku',Base_Color=(.80,.77,.74),Roughness=.92,Sheen_Weight=.5);bpy.ops.mesh.primitive_grid_add(x_subdivisions=260,y_subdivisions=190,size=2);o=bpy.context.object
  for v in o.data.vertices:
    x,y=v.co.x,v.co.y;e=max(0,(1-abs(x)**3.2)*(1-abs(y)**3.0));k=1-.10*(1-abs(y)**2)*(abs(x)**6)-0
    X_=x*2.55*(1-.06*(1-y*y)*abs(x)**4)*1;Y_=y*1.72*(1-.07*(1-x*x)*abs(y)**4)
    ck=.55+.45*math.exp(-((x)**2*2.2+(y+.05)**2*2.6))*-.35;kiv=.085*abs(noise.noise(Vector((X_*1.6+Y_*.9,Y_*1.2,5))))+.07*noise.noise(Vector((X_*3.2*(1+abs(y)),Y_*1.4,2)))*(abs(y)**2+abs(x)**2)
    v.co=(X_,Y_,1.05*e**.42*(ck+.35)+kiv*(e**.3))
  o.location=(0,Y(980),.0);o.rotation_euler=(0,0,.05);ekle(o,ku)
  nt=ku.node_tree;t=nt.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(O+'b-yas.png');t.extension='CLIP';tc=nt.nodes.new('ShaderNodeTexCoord');mp=nt.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1.62,1.62,1);mp.inputs['Location'].default_value=(-.31,-.31,0);mx=nt.nodes.new('ShaderNodeMix');mx.data_type='RGBA';L=nt.links.new;L(tc.outputs['UV'],mp.inputs[0]);L(mp.outputs[0],t.inputs[0]);L(t.outputs[1],mx.inputs[0]);mx.inputs[6].default_value=(.80,.77,.74,1);mx.inputs[7].default_value=(.52,.095,.05,1);L(mx.outputs[2],nt.nodes['Principled BSDF'].inputs['Base Color'])
  bu=nt.nodes.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.9;bu.inputs['Distance'].default_value=.03;L(t.outputs[1],bu.inputs['Height']);L(bu.outputs[0],nt.nodes['Principled BSDF'].inputs['Normal'])
  isik((-5,4,3.2),(0,-.2,.3),560,(.50,.62,1),1.2);isik((4.5,-3.5,2.4),(0,-.3,.4),240,(1,.50,.30),1);isik((0,3,7),(0,0,0),60,(.7,.8,1),4);cikar(O+'02-4-yastik-z.png',S,dunya=(.012,.016,.035),poz=.45)
