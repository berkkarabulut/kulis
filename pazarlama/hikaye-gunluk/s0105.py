import sys;from sahne import *
O='/tmp/h/o/';n=sys.argv[1];S=int(sys.argv[2]) if len(sys.argv)>2 else 90
def P(xc,yc,w,h,m,z=.04,rot=0,**k):return kagit((X(xc),Y(yc),z),w/B,h/B,m,rot,**k)
ka=lambda f,r=.62,**k:doku(mat(f,Roughness=r,Specular_IOR_Level=.3),O+f+'.png',**k)
kr=mat('kr',Metallic=1,Base_Color=(.86,.85,.84),Roughness=.14);al=mat('al',Metallic=1,Base_Color=(.92,.64,.26),Roughness=.22)
if n=='1':
  kutu((0,0,-.4),(14,18,.5),gur(mat('d',Roughness=.6),1.3,(.15,.075,.062),(.20,.105,.085),.08,bs=30),0)
  ci=gur(mat('ci',Roughness=.32,Coat_Weight=.25),4,(.055,.020,.009),(.085,.034,.016),.06,bs=20);cx=X(540);w,h=.86,.62;random.seed(4)
  for j in range(4):
    for i in range(4):
      x=cx+(i-1.5)*w;y=Y(640)-j*h
      if j==0 and i>=2 or (j==1 and i==3):continue
      kutu((x,y,.13),(w*.995,h*.995,.20),ci,.015);kutu((x,y,.24),(w*.84,h*.80,.12),ci,.05);kutu((x,y,.305),(w*.55,h*.45,.02),ci,.01)
  # folyo ve ambalaj
  fo=mat('fo',Metallic=1,Base_Color=(.86,.80,.72),Roughness=.22);o=kagit((cx,Y(1125),.16),3.75,3.4,fo,.02,n=150)
  for v in o.data.vertices:
    x,y=v.co.x,v.co.y;k=.11*abs(noise.noise(Vector((x*2.6,y*2.6,3))))+.06*noise.noise(Vector((x*6,y*6,1)));v.co.z=k+.22*(y>1.0)*max(0,y-1.0);v.co.y+=.10*noise.noise(Vector((x*3,0,7)))*(y>1.3)
  kutu((cx,Y(1190),.17),(3.56,2.7,.34),mat('pk',Base_Color=(.42,.03,.05),Roughness=.45),.10);P(540,1190,660,520,ka('e-cik',.42),.348,0,n=2)
  for i in range(90):
    a=random.uniform(0,6.28);R=abs(random.gauss(0,1.0));q=random.uniform(.015,.07);kutu((X(810)+R*math.cos(a),Y(600)+R*.8*math.sin(a),-.13),(q,q*random.uniform(.5,1),q*.6),ci,.005,(random.random(),random.random(),random.random()*3))
  kutu((X(935),Y(880),-.02),(w*.9,h*.9,.24),ci,.05,.5)
  isikler(1);cikar(O+'05-1-cikolata-z.png',S,poz=.4)
if n=='2':
  kutu((0,0,-.4),(14,18,.5),gur(mat('d',Roughness=.5),1.1,(.030,.012,.010),(.060,.024,.018),.1,olc=(5,.35,1),bs=9),0)
  P(540,960,820,954,ka('e-sen',.85),.05,-.015,n=80,dal=.09)
  mu=mat('mu',Base_Color=(.42,.018,.02),Roughness=.30,Coat_Weight=.5);bpy.ops.mesh.primitive_uv_sphere_add(radius=.56,segments=96,ring_count=48,location=(X(850),Y(1420),.12));o=bpy.context.object
  for v in o.data.vertices:
    a=math.atan2(v.co.y,v.co.x);k=1+.10*math.sin(a*3+1)+.06*math.sin(a*7);v.co.x*=k;v.co.y*=k;v.co.z*=.24
  ekle(o,mu);halka((X(850),Y(1420),.235),.36,.035,mu);cu=bpy.data.curves.new('t','FONT');cu.body='K';cu.size=.5;cu.extrude=.02;cu.bevel_depth=.012;cu.align_x='CENTER';cu.align_y='CENTER';cu.font=bpy.data.fonts.load('/usr/share/fonts/truetype/google-fonts/ofl/crimsontext/CrimsonText-SemiBoldItalic.ttf');q=bpy.data.objects.new('t',cu);sc.collection.objects.link(q);q.location=(X(850),Y(1420),.255);cu.materials.append(mu)
  # asma kilit
  pi=mat('pi',Metallic=1,Base_Color=(.80,.55,.22),Roughness=.25);x,y=X(165),Y(1530);kutu((x,y,.16),(1.05,.88,.42),pi,.12,.25);boru([(x-.40,y+.36,.16),(x-.52,y+.95,.16),(x-.10,y+1.32,.16),(x+.22,y+1.02,.16),(x+.12,y+.50,.16)],.085,kr);sil((x+.02,y-.02,.38),.11,.04,mat('dl',Base_Color=(.01,.01,.01)),b=0)
  kalem(X(900),Y(430),.35,(.02,.10,.06),2.6);isikler(1);cikar(O+'05-2-senet-z.png',S,poz=.45)
if n=='3':
  kutu((0,0,-.45),(14,18,.5),gur(mat('d',Roughness=.6),1.1,(.055,.075,.085),(.085,.112,.125),.1,olc=(.35,5,1),bs=9),0)
  def orgu(m):
    nt=m.node_tree;tc=nt.nodes.new('ShaderNodeTexCoord');ad=nt.nodes.new('ShaderNodeMath')
    for i,(b_,s) in enumerate((('X',8),('Y',9))):w=nt.nodes.new('ShaderNodeTexWave');w.bands_direction=b_;w.inputs['Scale'].default_value=s;nt.links.new(tc.outputs['Object'],w.inputs[0]);nt.links.new(w.outputs[0],ad.inputs[i])
    bu=nt.nodes.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.35;bu.inputs['Distance'].default_value=.02;nt.links.new(ad.outputs[0],bu.inputs['Height']);nt.links.new(bu.outputs[0],nt.nodes['Principled BSDF'].inputs['Normal']);return m
  def corap(x0,y0,ro,A_,B_,f,x=1):
    cu=bpy.data.curves.new('c','CURVE');cu.dimensions='3D';cu.bevel_depth=1;cu.bevel_resolution=16;cu.use_fill_caps=True;sp=cu.splines.new('BEZIER');N=[((0,0),.40),((0,-.55),.41),((.03,-1.0),.42),((.34,-1.36),.37),((.72,-1.44),.345),((.92,-1.44),.30),((1.05,-1.44),.20),((1.10,-1.44),.04)];sp.bezier_points.add(len(N)-1)
    for p,(q,r) in zip(sp.bezier_points,N):p.co=(q[0]*x,q[1],0);p.radius=r;p.handle_left_type=p.handle_right_type='AUTO'
    o=bpy.data.objects.new('s',cu);sc.collection.objects.link(o);bpy.context.view_layer.objects.active=o;bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.ops.object.convert(target='MESH');o=bpy.context.object
    for v in o.data.vertices:v.co.z=v.co.z*.34+.05*noise.noise(Vector((v.co.x*2+x0,v.co.y*2,1)))
    m=orgu(mat('c%f'%x0+str(y0),Roughness=.9,Sheen_Weight=.4));nt=m.node_tree;L=nt.links.new;tc=nt.nodes.new('ShaderNodeTexCoord');se=nt.nodes.new('ShaderNodeSeparateXYZ');L(tc.outputs['Object'],se.inputs[0])
    def me(op,*V):
      k=nt.nodes.new('ShaderNodeMath');k.operation=op
      for i,q in enumerate(V):
        if isinstance(q,(int,float)):k.inputs[i].default_value=q
        else:L(q,k.inputs[i])
      return k.outputs[0]
    U,V=me('MULTIPLY',se.outputs[0],x),se.outputs[1];uc=me('MAXIMUM',me('MAXIMUM',me('GREATER_THAN',U,.74),me('LESS_THAN',me('ADD',me('POWER',me('ADD',U,.36),2),me('POWER',me('ADD',V,1.42),2)),.27)),me('GREATER_THAN',V,-.22));cz=me('GREATER_THAN',me('FRACT',me('MULTIPLY',me('ADD',V,20),f)),.5) if f else me('MULTIPLY',V,0);k=me('MAXIMUM',uc,cz);mx=nt.nodes.new('ShaderNodeMix');mx.data_type='RGBA';L(k,mx.inputs[0]);mx.inputs[6].default_value=(*B_,1);mx.inputs[7].default_value=(*A_,1);L(mx.outputs[2],nt.nodes['Principled BSDF'].inputs['Base Color']);o.data.materials.append(m);o.data.shade_smooth();o.scale=(1.12,1.12,1);o.location=(X(x0),Y(y0),0);o.rotation_euler=(0,0,ro);return o
  kr_=(.72,.66,.56);corap(250,600,-.10,(.62,.05,.05),kr_,3.0);corap(815,600,.10,(.05,.16,.34),(.42,.55,.62),0,-1);corap(250,1125,.05,(.12,.28,.16),(.55,.58,.36),2.2);corap(825,1125,-.06,(.34,.13,.36),(.70,.50,.62),3.8,-1)
  # delik (3.) ve ayak parmağı
  te=mat('te',Base_Color=(.72,.40,.27),Roughness=.5,Subsurface_Weight=.2);x,y=X(250)+1.02,Y(1125)-1.50;sil((x,y,.10),.17,.05,mat('kara',Base_Color=(.02,.03,.02)),b=0);top((x,y,.12),.15,te,(1,1,.6));top((x+.05,y+.02,.20),.08,mat('tr',Base_Color=(.80,.52,.42),Roughness=.25),(1,.8,.35))
  for i,(x,y,a) in enumerate(((275,575,-.03),(790,575,.04),(275,1100,.03),(800,1100,-.03))):P(x,y-20,350,150,ka('e-c%d'%i,.8,alfa=True),.36,a,n=20,dal=.04)
  isikler(1);cikar(O+'05-3-corap-z.png',S,poz=.4)
