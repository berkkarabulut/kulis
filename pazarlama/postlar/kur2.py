"""python3 kur2.py E0 örnek   E levha, F müze, G pastane, H neon"""
import sys;sys.path.insert(0,'../hikaye-gunluk')
from sahne import *
O='/tmp/h/p/';s,i=sys.argv[1][0],int(sys.argv[1][1]);S=int(sys.argv[2])
Y=lambda p:(675-p)/B
def P(xc,yc,w,h,m,z=.04,rot=0,**k):return kagit((X(xc),Y(yc),z),w/B,h/B,m,rot,**k)
def ka(f,r=.6,**k):return doku(mat(f,Roughness=r,Specular_IOR_Level=.3),O+f+'.png',**k)
kr=mat('kr',Metallic=1,Base_Color=(.86,.85,.84),Roughness=.13);al=mat('al',Metallic=1,Base_Color=(.95,.64,.28),Roughness=.2)
CTF='/usr/share/fonts/truetype/google-fonts/ofl/crimsontext/CrimsonText-SemiBoldItalic.ttf';DMF='/home/claude/is/ortak/dm700n.ttf'  # dm700, üst üste binen çizgiler birleştirilmiş (fontTools removeOverlaps)
def yaz(t,loc,sz,m,f=DMF,ex=.02,bv=.02,rot=(0,0,0),ara=1.,bos=False,krema=False,ince=0):
  cu=bpy.data.curves.new('t','FONT');cu.body=t;cu.size=sz;cu.extrude=0 if bos else ex;cu.bevel_depth=bv;cu.bevel_resolution=5;cu.align_x='CENTER';cu.align_y='CENTER';cu.space_line=ara;cu.font=bpy.data.fonts.load(f)
  if bos:cu.fill_mode='NONE'
  else:cu.offset=-bv*ince
  o=bpy.data.objects.new('t',cu);sc.collection.objects.link(o);o.location=loc;o.rotation_euler=rot;cu.materials.append(m)
  if krema:
    bpy.ops.object.select_all(action='DESELECT');bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.convert(target='MESH');o=bpy.context.object;q=o.modifiers.new('r','REMESH');q.mode='VOXEL';q.voxel_size=.010;q=o.modifiers.new('s','SMOOTH');q.factor=.6;q.iterations=5;o.data.shade_smooth();q=o.modifiers.new('w','WEIGHTED_NORMAL') if 0 else None
  return o
if s=='E':
  # sabahtan geceye gökyüzü
  G=[((.95,.55,.35),(.20,.36,.62)),((.55,.72,.90),(.07,.24,.58)),((.60,.74,.88),(.10,.27,.55)),((.95,.72,.42),(.20,.34,.58)),((1.,.45,.20),(.20,.18,.42)),((.62,.20,.24),(.06,.06,.22)),((.10,.10,.26),(.012,.016,.06))][i]
  m=mat('gk',Base_Color=(0,0,0),Roughness=1);nt=m.node_tree;L=nt.links.new;tc=nt.nodes.new('ShaderNodeTexCoord');sp=nt.nodes.new('ShaderNodeSeparateXYZ');L(tc.outputs['Object'],sp.inputs[0]);mr=nt.nodes.new('ShaderNodeMapRange');mr.inputs['From Min'].default_value=-4;mr.inputs['From Max'].default_value=4.5;L(sp.outputs[1],mr.inputs[0]);r=nt.nodes.new('ShaderNodeValToRGB');r.color_ramp.elements[0].color=(*G[0],1);r.color_ramp.elements[1].color=(*G[1],1);L(mr.outputs[0],r.inputs[0])
  mp=nt.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(.32,.75,1);mp.inputs['Location'].default_value=(i*3.1,i,0);no=nt.nodes.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=1.3;no.inputs['Detail'].default_value=9;no.inputs['Roughness'].default_value=.55;L(tc.outputs['Object'],mp.inputs[0]);L(mp.outputs[0],no.inputs[0]);m2=nt.nodes.new('ShaderNodeMapRange');m2.inputs['From Min'].default_value=.50;m2.inputs['From Max'].default_value=.74;m2.inputs['To Max'].default_value=.75 if i<6 else .12;L(no.outputs[0],m2.inputs[0]);mx=nt.nodes.new('ShaderNodeMix');mx.data_type='RGBA';L(m2.outputs[0],mx.inputs[0]);L(r.outputs[0],mx.inputs[6]);mx.inputs[7].default_value=((1,.97,.93,1) if i<4 else (1,.55,.38,1) if i<6 else (.4,.4,.6,1));L(mx.outputs[2],nt.nodes['Principled BSDF'].inputs['Emission Color']);nt.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=.75;kutu((0,0,-6),(16,16,.1),m,0)
  if i==6:[top((random.uniform(-2.8,2.8),random.uniform(-1,3.4),-5.8),random.uniform(.006,.018),mat('y%d'%k,Base_Color=(0,0,0),Emission_Color=(1,.95,.85,1),Emission_Strength=3)) for k in range(80)]
  di=gur(mat('di',Metallic=.9,Roughness=.38),4,(.42,.43,.45),(.60,.61,.63),.08,bs=20);ar=mat('ar',Metallic=.8,Base_Color=(.32,.33,.35),Roughness=.45);x=[0,.0,.04,-.03,.03,0,0][i];a=(0,.02,-.03,.025,-.02,.015,0)[i]
  if i==0:
    for q in(-1.35,1.35):sil((q,0,-.15),.11,14,di,(math.pi/2,0,0),b=0)
    kutu((0,Y(560),.02),(4.62,2.86,.08),ar,.10);P(540,560,890,554,ka('Es0',.35,alfa=True),.075,0,n=2)
  else:
    sil((0,-1.2,-.15),.115,9,di,(math.pi/2,0,0),b=0);y=Y(470)
    if i==1:
      me=bpy.data.meshes.new('u');k=.98;me.from_pydata([(0,1.72*k,0),(1.92*k,-1.58*k,0),(-1.92*k,-1.58*k,0)],[],[(0,2,1)]);o=bpy.data.objects.new('u',me);sc.collection.objects.link(o);me.materials.append(ar);o.location=(0,y,.05);q=o.modifiers.new('s','SOLIDIFY');q.thickness=.05;P(540,470,760,680,ka('Es1',.35,alfa=True),.075,a,n=2);bpy.context.object.rotation_euler=(0,0,a);o.rotation_euler=(0,0,a)
    elif i==5:o=sil((0,y,.02),1.80,.08,ar,(0,0,math.pi/8+a),b=0,v=8);P(540,470,670,670,ka('Es5',.35,alfa=True),.075,a,n=2)
    elif i==6:kutu((0,y,.02),(3.40,3.40,.08),ar,.25,0);P(540,470,670,670,ka('Es6',.35,alfa=True),.075,0,n=2)
    else:sil((0,y,.02),1.70,.08,ar,b=.01);P(540,470,670,670,ka('Es%d'%i,.35,alfa=True),.075,a,n=2)
    for d_ in(-.9,.9):sil((0,y+d_,.09),.055,.04,kr,b=.012) if i not in(1,6) else None
    kutu((0,Y(1010),.02),(820/B,212/B,.07),ar,.06,-a*.6);P(540,1010,830,218,ka('Ep%d'%i,.4,alfa=True),.065,-a*.6,n=2);[sil((q,Y(1010),.08),.05,.04,kr,b=.012) for q in(-2.02,2.02)]
  ku=1. if i<6 else .42;isik((-5,5,7),(0,.3,0),700*ku,[(1,.72,.5),(1,.95,.88),(1,.95,.88),(1,.80,.55),(1,.55,.30),(1,.45,.35),(1,.72,.42)][i],1.2);isik((6,-3,8),(0,0,0),260*ku,(.6,.75,1),4);cikar(O+f'E{i}-z.png',S,poz=.25,h=1350)
if s in'F':
  # gerçek 3B oda: z yukarı
  du=gur(mat('du',Roughness=.85),1.2,(.018,.070,.058),(.030,.100,.082),.12,bs=30);ze=gur(mat('ze',Roughness=.25,Coat_Weight=.4),1.1,(.12,.055,.025),(.21,.10,.045),.05,olc=(.4,5,1));kutu((0,2.4,2),(16,.2,12),du,0);kutu((0,0,-3.1),(16,12,.2),ze,0)
  sv=mat('sv',Base_Color=(.62,.44,.18),Metallic=.8,Roughness=.35);kutu((0,2.28,-2.75),(16,.1,.5),mat('sp',Base_Color=(.05,.03,.02),Roughness=.4),.03);kutu((0,2.27,-1.0),(16,.08,.10),sv,.03)
  X9=(math.pi/2,0,0)
  if i==0:
    P_=kagit((0,2.28,1.55),5.0,2.5,ka('Fb',.5,alfa=True),0,n=2);P_.rotation_euler=X9
    ip=mat('ip',Base_Color=(.42,.02,.03),Roughness=.7,Sheen_Weight=.8)
    for x in(-2.0,0,2.0):sil((x,-.2,-1.9),.07,2.2,al);sil((x,-.2,-2.96),.36,.10,al,b=.03);top((x,-.2,-.72),.15,al)
    for x in(-2,0):boru([(x,-.2,-1.0),(x+.35,-.2,-1.55),(x+1,-.2,-1.85),(x+1.65,-.2,-1.55),(x+2,-.2,-1.0)],.085,ip)
    for x in(-4.0,4.0):boru([(x/2,-.2,-1.0),(x/2+x*.09,-.2,-1.55),(x/2+x*.25,-.2,-1.85)],.085,ip)
  else:
    be=gur(mat('be',Roughness=.18,Coat_Weight=.5),2.4,(.022,.026,.030),(.050,.056,.062),.02,p=(.45,.75));kutu((0,0,-2.0),(3.0,2.2,2.6),be,.04);q=kagit((0,-1.135,-1.72),2.72,.83,ka('Fe%d'%i,.6),0,n=2);q.rotation_euler=X9;kutu((0,-1.10,-1.72),(2.80,.03,.91),al,.01);z=-.70
    # cam fanus
    if i==6:
      ka_=mat('kd',Base_Color=(.40,.015,.03),Roughness=.75,Sheen_Weight=1);bpy.ops.mesh.primitive_uv_sphere_add(radius=1,segments=96,ring_count=64,location=(0,-.1,z+.26));o=bpy.context.object
      for v in o.data.vertices:
        f=lambda t:math.copysign(abs(t)**.55,t);v.co=(f(v.co.x)*.92,f(v.co.y)*.72,v.co.z*.30-.10*math.exp(-(v.co.x**2+v.co.y**2)*5)*(v.co.z>0))
      ekle(o,ka_);[top((a*.88,-.1+b*.68,z+.24),.07,al) for a in(-1,1) for b in(-1,1)]
      cm=mat('cm',Base_Color=(1,1,1),Roughness=.02,Alpha=.035,Coat_Weight=1);bpy.ops.mesh.primitive_uv_sphere_add(radius=1.24,segments=96,ring_count=48,location=(0,0,z+1.25));o=bpy.context.object
      for v in o.data.vertices:v.co.z=v.co.z if v.co.z>0 else -1.23*min(1,abs(v.co.z)*4);v.co.y*=.85
      ekle(o,cm).visible_shadow=False;halka((0,0,z+.05),1.24,.05,al,);top((0,0,z+2.56),.10,al)
    if i==1:
      mv=gur(mat('mv',Metallic=.6,Roughness=.3),2,(.02,.07,.26),(.03,.10,.34),.03);sil((0,0,z+.36),1.06,.72,mv,b=.03);sil((0,0,z+.725),.98,.03,mat('ii',Metallic=1,Base_Color=(.8,.74,.6),Roughness=.3),b=0);halka((0,0,z+.72),1.05,.035,al);halka((0,0,z+.12),1.065,.02,al)
      yaz('KURABİYE',(0,-1.09,z+.40),.25,al,CTF,.004,.006,(math.pi/2,0,0))
      kp=sil((1.25,-.35,z+.80),1.08,.14,mv,(.25,-1.15,0),b=.04)
      for k,(a,b,c) in enumerate(((-.55,-.25,(.75,.06,.10)),(.05,-.5,(.95,.62,.08)),(.52,-.1,(.10,.42,.30)),(-.10,.18,(.55,.18,.55)),(-.55,.42,(.92,.88,.80)),(.40,.50,(.08,.25,.62)))):
        h=.62;sil((a,b,z+.74+h/2),.17,h*.72,mat('ip%d'%k,Base_Color=c,Roughness=.55),b=.03);[sil((a,b,z+.74+h/2+e*h*.42),.22,.07,mat('mk%d'%k,Base_Color=(.62,.40,.20),Roughness=.5),b=.015) for e in(-1,1)]
      top((-1.35,-.6,z+.17),.26,mat('ig',Base_Color=(.65,.03,.05),Roughness=.8),(1,1,.8));random.seed(4)
      for k in range(7):a=random.uniform(0,6.28);d_=Vector((math.cos(a)*.6,math.sin(a)*.6,.8));p=Vector((-1.35,-.6,z+.17))+d_*.22;boru([p,p+d_*.12,p+d_*.26],.008,kr);top(p+d_*.27,.032,mat('tn%d'%k,Base_Color=random.choice(((.9,.8,.1),(.1,.5,.8),(.95,.95,.95))),Roughness=.2))
    if i==2:
      def pos(c,l,R,sd,rv,al_=1.):
        m=mat('po%d'%sd,Base_Color=c,Roughness=.32,Transmission_Weight=.12,Coat_Weight=.3);bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=6,radius=1);o=bpy.context.object
        for v in o.data.vertices:
          n=v.co.normalized();th=math.atan2(n.y,n.x);u_=.35+.65*max(0,n.z);w_=th*8+2.6*noise.noise(n*1.7+Vector((sd,0,0)));k=1+.12*noise.noise(n*1.6+Vector((sd,0,0)))+.10*u_*abs(math.sin(w_))+.05*abs(noise.noise(n*3.2+Vector((0,sd,0))));v.co=n*k;v.co.z*=rv
          if v.co.z<-.62*rv:v.co.z=-.62*rv
        o.scale=(R,R*.9,R);o.location=l;return ekle(o,m)
      pos((.80,.79,.77),(0,0,z+.62),1.02,3,1.0)
      for k,(c,x,y,h) in enumerate((((.80,.10,.10),-.42,-.15,1.62),((.08,.30,.65),.38,.05,1.72),((.95,.68,.08),.0,-.40,1.55),((.10,.45,.22),.0,.35,1.80))):pos(c,(x,y,z+h),.40,7+k,.9)
      for x in(-.62,.62):boru([(x-.22,-.55,z+1.40),(x-.30,-.62,z+1.95),(x,-.62,z+2.28),(x+.30,-.62,z+1.95),(x+.22,-.55,z+1.40)],.045,mat('sp%s'%x,Base_Color=(.80,.79,.77),Roughness=.35))
    if i==3:
      kutu((0,.15,z+.30),(1.5,.9,.6),mat('ay',Base_Color=(.03,.03,.035),Roughness=.5),.05);M=Matrix.Translation((0,-.42,z+1.08))@Matrix.Rotation(math.radians(66),4,'X');Q=[]
      Q.append(kutu((0,0,0),(.86,2.5,.22),mat('gv',Base_Color=(.028,.028,.034),Roughness=.45),.10));Q.append(sil((-.22,1.05,.12),.085,.05,mat('kz',Base_Color=(.85,.05,.04),Roughness=.3)))
      for r_ in range(4):
        for c in range(3):Q.append(kutu(((c-1)*.24,.72-r_*.22,.12),(.17,.13,.05),mat('t%d%d'%(r_,c),Base_Color=(.62,.62,.64),Roughness=.5),.03))
      Q.append(sil((0,-.42,.11),.29,.05,mat('dn',Base_Color=(.25,.25,.28),Roughness=.4)));Q.append(sil((0,-.42,.14),.11,.05,mat('ok',Base_Color=(.62,.62,.64),Roughness=.4)))
      for r_ in range(2):
        for c in range(4):Q.append(kutu(((c-1.5)*.19,-.86-r_*.17,.12),(.13,.09,.05),mat('u%d%d'%(r_,c),Base_Color=[(.75,.08,.06),(.08,.45,.15),(.85,.65,.05),(.08,.22,.65)][c] if r_ else (.45,.45,.48),Roughness=.5),.02))
      jl=mat('jl',Base_Color=(.95,.98,1),Roughness=.06,Alpha=.07,Coat_Weight=1);nt=jl.node_tree;n=nt.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=2.6;n.inputs['Distortion'].default_value=1.2;tc=nt.nodes.new('ShaderNodeTexCoord');bu=nt.nodes.new('ShaderNodeBump');bu.inputs['Distance'].default_value=.22;nt.links.new(tc.outputs['Object'],n.inputs[0]);nt.links.new(n.outputs[0],bu.inputs['Height']);[nt.links.new(bu.outputs[0],nt.nodes['Principled BSDF'].inputs[k]) for k in('Normal','Coat Normal')];o=kutu((0,0,.02),(1.02,2.74,.34),jl,.10);o.visible_shadow=False;Q.append(o)
      for o in Q:o.matrix_world=M@Matrix.Translation(o.location)
    if i==4:
      for k,(c,w) in enumerate((((.80,.66,.62),2.05),((.86,.83,.76),1.95),((.62,.74,.72),1.85))):
        m=gur(mat('hv%d'%k,Roughness=1,Sheen_Weight=.8),40,tuple(v*.82 for v in c),c,.9,bs=70)
        for e in range(2):o=kutu((0,0,z+.17+k*.44+e*.20),(w,1.35,.21),m,.10);o.modifiers['b'].segments=8
        dn=mat('dn%d'%k,Base_Color=(.90,.86,.78),Roughness=.9);kutu((0,-.70,z+.27+k*.44),(w*.98,.03,.10),dn,.01);[halka((-w/2+.12+q*.155,-.72,z+.20+k*.44),.062,.017,dn,X9) for q in range(int(w/.155)-1)]
      kd=mat('kd',Base_Color=(.62,.05,.12),Roughness=.35,Sheen_Weight=.5);kutu((0,0,z+.70),(.20,1.42,1.40),kd,.02);h=z+1.42
      for a in(-1,1):boru([(0,-.1,h),(a*.45,-.25,h+.42),(a*.72,-.15,h+.20),(a*.40,-.05,h+.02),(0,-.1,h)],.075,kd);boru([(0,-.3,h),(a*.25,-.75,h-.05),(a*.38,-.86,h-.5)],.06,kd)
      top((0,-.15,h+.04),.13,kd)
    if i==5:
      import bmesh;por=mat('por',Base_Color=(.86,.83,.78),Roughness=.10,Coat_Weight=.8);la=mat('la',Base_Color=(.42,.03,.09),Roughness=.15,Coat_Weight=.8)
      def torna(PR,l,m,n=96):
        me=bpy.data.meshes.new('t');bm=bmesh.new();R_=[[bm.verts.new((r_*math.cos(a/n*2*math.pi),r_*math.sin(a/n*2*math.pi),z_)) for a in range(n)] for r_,z_ in PR]
        for u,v in zip(R_,R_[1:]):[bm.faces.new((u[k],u[(k+1)%n],v[(k+1)%n],v[k])) for k in range(n)]
        bm.to_mesh(me);o=bpy.data.objects.new('t',me);sc.collection.objects.link(o);o.location=l;return ekle(o,m)
      def takim(x,y,z,k):
        torna([(.01,.05),(.55*k,.05),(.80*k,.12),(1.02*k,.22),(1.03*k,.24),(.80*k,.15),(.55*k,.08),(.01,.08)],(x,y,z),por);halka((x,y,z+.235),1.02*k,.022,al);halka((x,y,z+.16),.82*k,.012,la)
        torna([(.01,.10),(.28*k,.10),(.30*k,.16),(.46*k,.34*k+.06),(.56*k,.78*k),(.60*k,1.02*k),(.57*k,1.02*k),(.52*k,.76*k),(.40*k,.36*k+.06),(.01,.24)],(x,y,z),por);halka((x,y,z+1.02*k),.585*k,.02,al);halka((x,y,z+.80*k),.572*k,.014,al)
        for q in range(9):a=q/9*2*math.pi+.35;top((x+.545*k*math.cos(a),y+.545*k*math.sin(a),z+.60*k),.075*k,la,(1,1,1.2));top((x+.555*k*math.cos(a+.35),y+.555*k*math.sin(a+.35),z+.66*k),.035*k,al)
        boru([(x+.54*k,y-.05,z+.86*k),(x+.92*k,y-.12,z+.92*k),(x+.90*k,y-.12,z+.42*k),(x+.46*k,y-.05,z+.40*k)],.045*k,por)
      takim(-.12,-.15,z,1.12);kutu((1.16,.45,z+.5),(.62,.5,1.0),mat('kt',Base_Color=(.30,.02,.06),Roughness=.6),.03) if 0 else None
  l=bpy.data.lights.new('sp','SPOT');l.energy=2300 if i else 1500;l.color=(1,.84,.62);l.spot_size=.62 if i else .95;l.spot_blend=.55;l.shadow_soft_size=.22;o=bpy.data.objects.new('sp',l);o.location=(-1.6,-4.6,6.4);o.rotation_euler=(Vector((0,.3,-.2 if i else .8))-Vector(o.location)).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(o)
  isik((-4,-6,1.5),(0,0,-1),230,(1,.86,.70),2.5);isik((5,-3,3),(0,0,-.5),110,(.50,.70,1),2);cikar(O+f'F{i}-z.png',S,dunya=(.03,.035,.04),poz=.5,h=1350,persp=((0,-13,1.0),(0,0,-.32 if i==0 else -.42),math.radians(27.5 if i==0 else 21.5)))
if s=='G':
  ZR=[((.62,.30,.34),(.70,.37,.41)),((.30,.44,.42),(.37,.52,.50)),((.55,.42,.22),(.63,.50,.28)),((.28,.33,.50),(.35,.41,.58)),((.50,.28,.20),(.58,.35,.26)),((.38,.46,.32),(.45,.54,.39)),((.055,.030,.075),(.085,.05,.11))][i]
  o=kagit((0,0,-.30),13,14,gur(mat('or',Roughness=.95,Sheen_Weight=.4),1.4,*ZR,.12,bs=60),n=120)
  for v in o.data.vertices:v.co.z=.10*noise.noise(Vector((v.co.x*.5,v.co.y*.4,i*3)))
  KR=[((.88,.80,.72),(.85,.32,.40)),((.90,.56,.60),(.92,.86,.80)),((.90,.86,.76),(.45,.22,.10)),((.42,.60,.72),(.92,.88,.82)),((.13,.055,.03),(.88,.62,.34)),((.92,.89,.83),(.92,.89,.83)),((.90,.88,.86),(.85,.24,.14))][i]
  kr1=gur(mat('k1',Roughness=.42,Coat_Weight=.2,Subsurface_Weight=.1),3,tuple(v*.96 for v in KR[0]),KR[0],.10,bs=6);kr2=mat('k2',Base_Color=KR[1],Roughness=.38,Coat_Weight=.25)
  cy=Y(575 if i else 610);R=2.18 if i else 2.05;por=mat('por',Base_Color=(.86,.84,.80),Roughness=.14,Coat_Weight=.7);sil((0,cy,-.14),R+.36,.12,por,b=.05);halka((0,cy,-.06),R+.30,.05,por)
  g=sil((0,cy,.40),R,.95,kr1,b=.16);TT=.885
  # kenar kreması
  N=26
  for k in range(N):
    a=k/N*2*math.pi;x,y=(R-.24)*math.cos(a),(R-.24)*math.sin(a)
    for q,(rr,zz) in enumerate(((.225,.03),(.165,.15),(.09,.25))):o=top((x,cy+y,TT+zz),rr,kr2,(1,1,.62),(0,0,a+q*.5))
  for k in range(34):a=k/34*2*math.pi;top(((R+.06)*math.cos(a),cy+(R+.06)*math.sin(a),-.01),.15,kr2,(1,1,.8))
  YZ=['Özür\nPastanesi','Özür dilerim\nama','Öyle\nhissettiysen\nüzgünüm','Tamam özür.\nOldu mu?','Özür dilerim\nda sen de','Özür dilerim.',''][i];ic={0:(.62,.05,.12),1:(.55,.03,.10),2:(.30,.12,.05),3:(.10,.05,.22),4:(.92,.70,.42),5:(.50,.04,.09),6:(.62,.05,.10)}[i]
  im_=mat('im',Base_Color=ic,Roughness=.25,Coat_Weight=.7)
  if YZ:yaz(YZ,(0,cy+(.0 if YZ.count('\n')<2 else .02),TT+.03),{0:.70,1:.56,2:.50,3:.52,4:.54,5:.54}[i],im_,DMF,.050,.012,(0,0,.05 if i!=5 else 0),.98,ince=.7)
  random.seed(i)
  ki=mat('ki',Base_Color=(.55,.012,.02),Roughness=.12,Coat_Weight=1);ye=mat('ye',Base_Color=(.10,.30,.05),Roughness=.5)
  if i in(0,1):
    for k in range(0,N,2 if i==0 else 26//5):a=k/N*2*math.pi;x,y=(R-.24)*math.cos(a),cy+(R-.24)*math.sin(a);top((x,y,TT+.34),.15,ki);boru([(x,y,TT+.44),(x+.05,y+.04,TT+.6),(x+.14,y+.10,TT+.7)],.012,ye)
  if i in(2,3):
    for k in range(150):
      a=random.uniform(0,6.28);r_=R*.80*math.sqrt(random.random());x,y=r_*math.cos(a),r_*math.sin(a)
      if abs(y)<(.98 if i==2 else .75) and abs(x)<1.6:continue
      sil((x,cy+y,TT+.02),.020,.13,mat('sk%d'%(k%5),Base_Color=[(.9,.2,.3),(.95,.8,.2),(.3,.7,.6),(.95,.95,.9),(.5,.3,.7)][k%5],Roughness=.35),(math.pi/2,0,random.uniform(0,3)),b=0)
  if i==3:  # ısırık
    c=(1.62,cy-1.75);ck=mat('ck',Base_Color=(.36,.17,.07),Roughness=.95)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.78,location=(c[0],c[1],.7));h=bpy.context.object;h.scale=(1,1,2)
    for o in list(sc.objects):
      if o.type=='MESH' and o is not h and o.location.z>-.05 and ((o.location.x-c[0])**2+(o.location.y-c[1])**2<.95**2) and o is not g:bpy.data.objects.remove(o)
    ck2=gur(ck,9,(.20,.08,.03),(.45,.24,.11),1,bs=16);h.data.materials.append(ck2);q=g.modifiers.new('bo','BOOLEAN');q.object=h;q.operation='DIFFERENCE';q.solver='EXACT';h.hide_render=True;kutu((c[0]-.0,c[1]-.0,-.05),(.01,.01,.01),ck2)
    for k in range(40):a=random.uniform(0,6.28);r_=random.uniform(.0,.75);w=random.uniform(.02,.09);kutu((c[0]+r_*math.cos(a),c[1]+r_*math.sin(a),-.04),(w,w*.8,w*.7),ck2,.005,random.uniform(0,3))
  if i==4:
    for k in range(9):a=random.uniform(0,6.28);[top((math.cos(a)*(R-.65)+random.uniform(-.1,.1),cy+math.sin(a)*(R-.65)+random.uniform(-.1,.1),TT+.05),.05,mat('fn',Base_Color=(.62,.36,.14),Roughness=.5)) for _ in range(4)]
  if i==6:
    # pasta üstünde şekilli K
    P(552,575,326,280,doku(mat('kk',Roughness=.3,Coat_Weight=.6),O+'Gk.png',alfa=True),TT+.045,0,n=2)
  ea=[-.03,.02,-.02,.03,-.02,.02,0][i];P(540,1105,800,230,ka('Ge%d'%i,.7,alfa=True),.20,ea,n=30,dal=.03)
  isikler(.95);cikar(O+f'G{i}-z.png',S,poz=.35,h=1350)
if s=='H':
  m=mat('tg',Roughness=.62,Specular_IOR_Level=.6);nt=m.node_tree;L=nt.links.new;tc=nt.nodes.new('ShaderNodeTexCoord');b=nt.nodes.new('ShaderNodeTexBrick');b.inputs['Scale'].default_value=1.0;b.inputs['Brick Width'].default_value=.86;b.inputs['Row Height'].default_value=.30;b.inputs['Mortar Size'].default_value=.022;b.inputs['Mortar Smooth'].default_value=.4
  R_=[(.17,.075,.06),(.07,.10,.16),(.15,.06,.09),(.08,.13,.12),(.16,.10,.05),(.09,.09,.12),(.12,.05,.07)][i];b.inputs['Color1'].default_value=(*R_,1);b.inputs['Color2'].default_value=(*[v*.55 for v in R_],1);b.inputs['Mortar'].default_value=(.03,.028,.03,1);L(tc.outputs['Object'],b.inputs[0]);L(b.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color'])
  n=nt.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=7;n.inputs['Detail'].default_value=9;L(tc.outputs['Object'],n.inputs[0]);a=nt.nodes.new('ShaderNodeMath');a.operation='MULTIPLY_ADD';a.inputs[1].default_value=-1.4;L(b.outputs['Fac'],a.inputs[0]);L(n.outputs[0],a.inputs[2]);bu=nt.nodes.new('ShaderNodeBump');bu.inputs['Distance'].default_value=.06;L(a.outputs[0],bu.inputs['Height']);L(bu.outputs[0],nt.nodes['Principled BSDF'].inputs['Normal']);kutu((0,0,-.35),(16,16,.2),m,0)
  def ne(n,c,g=9):return mat(n,Base_Color=(.02,.02,.02),Emission_Color=(*[v**1.5 for v in c],1),Emission_Strength=g*.62)
  so=mat('so',Base_Color=(.42,.42,.46),Roughness=.25,Coat_Weight=.5);ka2=mat('ka2',Base_Color=(.012,.012,.014),Roughness=.6)
  ME,MA,YE,SA,PE,BE=(1,.16,.06),(.10,.42,1),(.10,1,.45),(1,.55,.08),(1,.10,.45),(1,.72,.50)
  def ny(t,x,y,sz,c,f=DMF,bv=.026,g=9,ad=''):
    bv=bv*min(1,.35+.65*sz) if f==DMF else bv;return yaz(t,(X(x),Y(y),.10),sz,c if not isinstance(c,tuple) else ne('n'+t[:3]+ad,c,g),f,bv=bv,bos=True)
  def sek(PP,c,kapali=False,r=.034,g=9,ad='s'):return boru([(X(a),Y(b),.12) for a,b in PP],r,ne(ad+str(PP[0]),c,g),kapali)
  def cer(x0,y0,x1,y1,c,g=8):  # yuvarlak köşeli çerçeve
    k=60;Q=[]
    for cx,cy,a0 in((x1-k,y0+k,-90),(x1-k,y1-k,0),(x0+k,y1-k,90),(x0+k,y0+k,180)):Q+=[(cx+k*math.cos(math.radians(a0+t)),cy+k*math.sin(math.radians(a0+t))) for t in(0,30,60,90)]
    P_=[]
    for u,v in zip(Q,Q[1:]+Q[:1]):P_+=[u] if math.hypot(u[0]-v[0],u[1]-v[1])<90 else [u]+[(u[0]+(v[0]-u[0])*t,u[1]+(v[1]-u[1])*t) for t in(.03,.35,.65,.97)]
    sek(P_,c,True,.034,g,'c')
  if i==0:ny('AÇIK',540,430,1.75,ME,g=11);cer(130,215,950,640,MA);ny('gece 3',540,745,.78,BE,CTF,.011);[sek([(a,170),(a,205)],MA,ad='t') for a in(300,780)] if 0 else None
  if i==1:ny('NÖBETÇİ',540,330,1.02,YE);ny('ARKADAŞ',540,520,1.02,ME);cer(105,205,975,650,YE);[sek([(540+q*46,735),(540+q*46+32,735)],BE,r=.05,ad='b%d'%q) for q in(-3,-2,-1,0,1,2)] if 0 else ny('...',540,745,1.3,BE,bv=.03)
  if i==2:
    ny('ESKİ',540,330,1.25,so);ny('SEVGİLİ',540,540,1.15,PE,g=5);ny('KAPALI',540,760,.62,so);boru([(X(300),Y(190),.12),(X(330),Y(120),.05),(X(420),Y(60),0),(X(430),Y(-60),0)],.018,ka2)
  if i==3:
    cer(330,170,750,820,MA);sek([(345,430),(735,430)],MA,ad='o');sek([(395,260),(395,360)],BE,r=.045,ad='k1');sek([(395,490),(395,650)],BE,r=.045,ad='k2');ny('24',575,310,.85,SA);ny('SAAT',575,555,.56,SA,ad='a');ny('AÇIK',575,670,.56,YE,ad='b')
  if i==4:
    ny('KEŞKE',540,320,1.45,SA);ny('kafe',540,545,1.3,PE,CTF,.016);sek([(390,700),(405,800),(470,830),(610,830),(675,800),(690,700)],BE,ad='f');sek([(390,700),(690,700)],BE,ad='g');sek([(690,725),(765,725),(760,795),(680,790)],BE,ad='h')
  if i==5:
    ny('UYKU',540,430,1.75,so);cer(130,235,950,625,(.10,.42,1),.0);ny('KAPALI',540,760,.70,ME,g=9)
    boru([(X(780),Y(625),.12),(X(800),Y(760),.1),(X(770),Y(840),.1),(X(790),Y(900),.1)],.02,ka2)
  if i==6:
    P(558,430,596,512,doku(mat('kn',Base_Color=(0,0,0),Roughness=.3),O+'Hk.png',em=3.2,alfa=True),.10,0,n=2);cer(210,130,870,745,ME,9);ny('AÇIK',540,840,.62,YE)
    l=bpy.data.lights.new('l','AREA');l.energy=60;l.color=(1,.5,.35);l.size=2.4;q=bpy.data.objects.new('l',l);q.location=(0,Y(430),.6);q.rotation_euler=(math.pi,0,0);sc.collection.objects.link(q);q.visible_camera=False
  isik((-4,5,4),(0,0,0),70,(.35,.45,1),2);isik((4,-6,3),(0,-1,0),36,(1,.45,.30),2);cikar(O+f'H{i}-z.png',S,dunya=(.006,.007,.012),poz=.45,h=1350)
