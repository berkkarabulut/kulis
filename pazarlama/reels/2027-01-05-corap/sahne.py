"""python3 sahne.py PARÇA örnek yüzde  (parçalar aşağıda)"""
import bpy,math,random,sys
from mathutils import Vector
K,S,PR=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);O='/home/claude/is/corap/'
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;random.seed(6)
def mat(n,**k):
  m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF']
  for a,v in k.items():
    if 'Color' in a and len(v)==3:v=(*v,1)
    b.inputs[a.replace('_',' ')].default_value=v
  return m
def gur(m,s,r0,r1,bump=.1,bs=None,olc=(1,1,1)):
  nt=m.node_tree;L=nt.links.new;b=nt.nodes['Principled BSDF'];tc=nt.nodes.new('ShaderNodeTexCoord');mp=nt.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=olc;n=nt.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=s;n.inputs['Detail'].default_value=8;r=nt.nodes.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position,e[1].position=.35,.7;e[0].color=(*r0,1);e[1].color=(*r1,1);L(tc.outputs['Object'],mp.inputs[0]);L(mp.outputs[0],n.inputs[0]);L(n.outputs[0],r.inputs[0]);L(r.outputs[0],b.inputs['Base Color']);n2=nt.nodes.new('ShaderNodeTexNoise');n2.inputs['Scale'].default_value=bs or s;n2.inputs['Detail'].default_value=4;L(mp.outputs[0],n2.inputs[0]);bu=nt.nodes.new('ShaderNodeBump');bu.inputs['Strength'].default_value=bump;bu.inputs['Distance'].default_value=.03;L(n2.outputs[0],bu.inputs['Height']);L(bu.outputs[0],b.inputs['Normal']);return m
def ekle(o,m,b=0):
  o.data.materials.append(m)
  if b:q=o.modifiers.new('b','BEVEL');q.width=b;q.segments=4;q.limit_method='ANGLE'
  o.data.shade_smooth();return o
def kutu(l,s,m,b=.02,rot=(0,0,0)):
  bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;o.scale=s;bpy.ops.object.transform_apply(scale=True);o.location=l;o.rotation_euler=rot;return ekle(o,m,b)
def sil(l,r,h,m,b=.01,r2=None,rot=(0,0,0)):
  bpy.ops.mesh.primitive_cone_add(radius1=r,radius2=r if r2 is None else r2,depth=h,location=l,vertices=96,rotation=rot);return ekle(bpy.context.object,m,b)
def alan(loc,h,en,c,s,sy=None):
  l=bpy.data.lights.new('l','AREA');l.energy=en;l.color=c;l.size=s
  if sy:l.shape='RECTANGLE';l.size_y=sy
  o=bpy.data.objects.new('l',l);o.location=loc;o.rotation_euler=(Vector(h)-Vector(loc)).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(o)
def kam(loc,h,ac,w=1080,hh=1920,f=None):
  c=bpy.data.cameras.new('c');c.sensor_fit='HORIZONTAL';c.angle=math.radians(ac);o=bpy.data.objects.new('c',c);o.location=loc;o.rotation_euler=(Vector(h)-Vector(loc)).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(o);sc.camera=o;sc.render.resolution_x=w;sc.render.resolution_y=hh
  if f:c.dof.use_dof=True;c.dof.focus_distance=f;c.dof.aperture_fstop=.6
wd=bpy.data.worlds.new('w');sc.world=wd;wd.use_nodes=True;bg=wd.node_tree.nodes['Background'].inputs[0]
sc.render.engine='CYCLES';sc.cycles.samples=S;sc.cycles.use_denoising=True;sc.cycles.max_bounces=6;sc.cycles.use_adaptive_sampling=True;sc.cycles.adaptive_threshold=.03;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.render.image_settings.file_format='PNG'


def cub(a,b,r,m):a,b=Vector(a),Vector(b);d=b-a;bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=d.length,location=(a+b)/2,vertices=48);o=bpy.context.object;o.rotation_euler=d.to_track_quat('Z','Y').to_euler();return ekle(o,m)
def kure(l,s,m,rot=(0,0,0)):bpy.ops.mesh.primitive_uv_sphere_add(radius=1,location=l,segments=64,ring_count=32,rotation=rot);o=bpy.context.object;o.scale=s;return ekle(o,m)
def torus(l,R,r,m,rot=(math.pi/2,0,0)):bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,location=l,rotation=rot,major_segments=128,minor_segments=24);return ekle(bpy.context.object,m)
def orto(w,h,gen,x=0,z=0):
  c=bpy.data.cameras.new('c');c.type='ORTHO';c.sensor_fit='HORIZONTAL';c.ortho_scale=gen;o=bpy.data.objects.new('c',c);o.location=(x,-12,z);o.rotation_euler=(math.pi/2,0,0);sc.collection.objects.link(o);sc.camera=o;sc.render.resolution_x=w;sc.render.resolution_y=h
X90=(math.pi/2,0,0)
def say():sc.render.film_transparent=True;sc.render.image_settings.color_mode='RGBA'
def celik(n,c,r,sc_=6,olc=(1,1,1)):
  m=gur(mat(n,Metallic=1,Roughness=r),sc_,tuple(v*.72 for v in c),c,.05,60,olc);return m

def orgu(m,s=46,g=.35):  # örgü dokusu
  nt=m.node_tree;b=nt.nodes['Principled BSDF'];tc=nt.nodes.new('ShaderNodeTexCoord');w=nt.nodes.new('ShaderNodeTexWave');w.inputs['Scale'].default_value=s/6;w.inputs['Distortion'].default_value=1.2;w.bands_direction='X';w2=nt.nodes.new('ShaderNodeTexWave');w2.bands_direction='Z';w2.inputs['Scale'].default_value=s/5;ad=nt.nodes.new('ShaderNodeMath');bu=nt.nodes.new('ShaderNodeBump');bu.inputs['Strength'].default_value=g;bu.inputs['Distance'].default_value=.02
  for x in(w,w2):nt.links.new(tc.outputs['Object'],x.inputs[0])
  nt.links.new(w.outputs[0],ad.inputs[0]);nt.links.new(w2.outputs[0],ad.inputs[1]);nt.links.new(ad.outputs[0],bu.inputs['Height']);nt.links.new(bu.outputs[0],b.inputs['Normal']);return m
def cizgili(n,c1,c2,f):
  m=mat(n,Roughness=.9,Sheen_Weight=.4);nt=m.node_tree;L=nt.links.new;tc=nt.nodes.new('ShaderNodeTexCoord');sp=nt.nodes.new('ShaderNodeSeparateXYZ');mu=nt.nodes.new('ShaderNodeMath');mu.operation='MULTIPLY';mu.inputs[1].default_value=f;fr=nt.nodes.new('ShaderNodeMath');fr.operation='FRACT';r=nt.nodes.new('ShaderNodeValToRGB');r.color_ramp.interpolation='CONSTANT';r.color_ramp.elements[0].color=(*c1,1);r.color_ramp.elements[1].position=.5;r.color_ramp.elements[1].color=(*c2,1);ad=nt.nodes.new('ShaderNodeMath');ad.inputs[1].default_value=20;L(tc.outputs['Object'],sp.inputs[0]);L(sp.outputs[2],ad.inputs[0]);L(ad.outputs[0],mu.inputs[0]);L(mu.outputs[0],fr.inputs[0]);L(fr.outputs[0],r.inputs[0]);L(r.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color']);return orgu(m)
def puanli(n,c1,c2,sc_,esik=.32):
  m=mat(n,Roughness=.9,Sheen_Weight=.4);nt=m.node_tree;L=nt.links.new;tc=nt.nodes.new('ShaderNodeTexCoord');mp=nt.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1,.0,1);v=nt.nodes.new('ShaderNodeTexVoronoi');v.inputs['Scale'].default_value=sc_;v.inputs['Randomness'].default_value=.35;r=nt.nodes.new('ShaderNodeValToRGB');r.color_ramp.interpolation='CONSTANT';r.color_ramp.elements[0].color=(*c2,1);r.color_ramp.elements[1].position=esik;r.color_ramp.elements[1].color=(*c1,1);L(tc.outputs['Object'],mp.inputs[0]);L(mp.outputs[0],v.inputs[0]);L(v.outputs[0],r.inputs[0]);L(r.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color']);return orgu(m)
def corap(m,uc,x=1):
  cu=bpy.data.curves.new('c','CURVE');cu.dimensions='3D';cu.bevel_depth=1;cu.bevel_resolution=16;cu.use_fill_caps=True;sp=cu.splines.new('BEZIER');N=[((0,0,0),.40),((.0,0,-.75),.41),((.03,0,-1.36),.42),((.34,0,-1.72),.37),((.72,0,-1.80),.345),((.92,0,-1.80),.30),((1.05,0,-1.80),.20),((1.10,0,-1.80),.04)];sp.bezier_points.add(len(N)-1)
  for p,(q,r) in zip(sp.bezier_points,N):p.co=(q[0]*x,q[1],q[2]);p.radius=r;p.handle_left_type=p.handle_right_type='AUTO'
  o=bpy.data.objects.new('s',cu);sc.collection.objects.link(o);bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.convert(target='MESH');o=bpy.context.object
  for v in o.data.vertices:
    v.co.y*=.52;q=v.co
    v.co.y+=.035*math.sin(q.x*7+q.z*3)*(1 if q.z<-.1 else .4)
  o.data.materials.append(m);nt=m.node_tree;L=nt.links.new;P=nt.nodes['Principled BSDF'];ls=P.inputs['Base Color'].links;eski=ls[0].from_socket if ls else None
  tc=nt.nodes.new('ShaderNodeTexCoord');sp=nt.nodes.new('ShaderNodeSeparateXYZ');L(tc.outputs['Object'],sp.inputs[0])
  def me(op,*v):
    n=nt.nodes.new('ShaderNodeMath');n.operation=op
    for i,q in enumerate(v):
      if isinstance(q,(int,float)):n.inputs[i].default_value=q
      else:L(q,n.inputs[i])
    return n.outputs[0]
  X,Z=me('MULTIPLY',sp.outputs[0],x),sp.outputs[2];uy=me('ADD',me('POWER',me('ADD',X,.36),2),me('POWER',me('ADD',Z,1.78),2));k=me('MAXIMUM',me('MAXIMUM',me('GREATER_THAN',X,.74),me('LESS_THAN',uy,.27)),me('GREATER_THAN',Z,-.24))
  mx=nt.nodes.new('ShaderNodeMix');mx.data_type='RGBA';L(k,mx.inputs[0]);eski and L(eski,mx.inputs[6]);mx.inputs[7].default_value=uc.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value[:];L(mx.outputs[2],P.inputs['Base Color'])
  q=o.modifiers.new('s','SUBSURF');q.levels=q.render_levels=1;o.data.shade_smooth();return o
if K in('a','k','p','g','t'):
  bg.default_value=(.20,.14,.20,1);sc.view_settings.exposure=.45;ki=(.78,.075,.055);be=(.90,.84,.74)
  if K in 'ak':corap(cizgili(K,ki,be,3.1),orgu(mat('u',Base_Color=ki,Roughness=.9,Sheen_Weight=.4)),-1 if K=='a' else 1)
  if K=='p':corap(puanli('p',(.92,.42,.58),(.98,.92,.88),4.6),orgu(mat('u',Base_Color=(.62,.10,.30),Roughness=.9,Sheen_Weight=.4)),1)
  if K=='g':
    corap(orgu(gur(mat('g',Roughness=.95,Sheen_Weight=.5),6,(.26,.33,.40),(.36,.44,.52),.1,30),40,.5),orgu(mat('u',Base_Color=(.16,.21,.29),Roughness=.95)),-1)
    kutu((-.36,-.215,-1.60),(.34,.05,.30),orgu(mat('y',Base_Color=(.85,.55,.16),Roughness=.9)),.02,(.0,.3,0))
  if K=='t':
    P_=[]
    P_.append(kutu((0,0,-.62),(2.0,.42,1.25),bz:=mat('x'),0));
    for x in(-1,1):P_.append(kutu((x*.60,0,-1.45),(.98,.42,.95),bz,0,(0,-x*.10,0)))
    bpy.ops.object.select_all(action='DESELECT');[o.select_set(True) for o in P_];bpy.context.view_layer.objects.active=P_[0];bpy.ops.object.join();o=bpy.context.object;q=o.modifiers.new('r','REMESH');q.mode='VOXEL';q.voxel_size=.035;q=o.modifiers.new('sm','SMOOTH');q.factor=.9;q.iterations=28;bpy.ops.object.convert(target='MESH');o=bpy.context.object
    for v in o.data.vertices:
      c=v.co;w=c.z+o.location.z;v.co.y+=.05*math.sin(c.x*9+w*2)*(.5+.5*min(1,abs(w)));v.co.x*=1+.03*math.sin(w*9)
      if w>-.16:v.co.x*=.90
    o.data.materials.clear();o.data.materials.append(puanli('t',(.93,.90,.86),(.80,.30,.42),5.2,.17));o.data.shade_smooth()
    for x in(-1,1):
      for i in range(9):kure((x*.66+(i-4)*.115,-.05,-1.93-.03*math.cos(i*1.57)),(.075,.20,.06),mat('dn%d%d'%(x,i),Base_Color=(.80,.30,.42),Roughness=.9))
    kutu((0,-.24,-.12),(.20,.06,.09),mat('fy',Base_Color=(.80,.12,.30),Roughness=.6),.03,(0,.4,0));kutu((0,-.24,-.12),(.20,.06,.09),mat('fy2',Base_Color=(.80,.12,.30),Roughness=.6),.03,(0,-.4,0))
  alan((-4,-4.5,2.2),(0,0,-1),330,(1,.70,.42),1.6);alan((4,-3,.5),(0,0,-1),150,(.62,.50,1),1.6);alan((2,3.4,2.5),(0,0,-.8),500,(1,.52,.26),1.4);alan((0,-6,-3),(0,0,-1),70,(1,.62,.55),3)
  say();orto(780,650,3.0,0,-1.05)
if K=='m':
  bg.default_value=(.25,.18,.2,1);w=gur(mat('w',Roughness=.6),4,(.52,.32,.15),(.72,.50,.27),.1,20,(6,1,1))
  for x in(-1,1):kutu((x*.055,-.05,0),(.085,.16,.86),w,.02,(0,x*.03,0))
  torus((0,-.14,.10),.055,.018,mat('t',Metallic=1,Base_Color=(.7,.7,.72),Roughness=.25));alan((-3,-4,3),(0,0,0),170,(1,.76,.5),1);alan((3,-3,0),(0,0,0),70,(.6,.5,1),1);say();orto(130,260,.5)
if K=='sehir':
  bg.default_value=(.10,.07,.12,1);sc.view_settings.exposure=.35;sc.view_settings.look='AgX - Punchy';random.seed(11)
  # gökyüzü
  m=bpy.data.materials.new('gk');m.use_nodes=True;nt=m.node_tree;b=nt.nodes['Principled BSDF'];tc=nt.nodes.new('ShaderNodeTexCoord');sp=nt.nodes.new('ShaderNodeSeparateXYZ');r=nt.nodes.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].color=(1,.42,.13,1);e[1].color=(.10,.10,.30,1);q=e.new(.50);q.color=(1,.30,.20,1);q=e.new(.72);q.color=(.52,.17,.34,1)
  no=nt.nodes.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=2.4;no.inputs['Detail'].default_value=8;mp=nt.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(.7,1,3.4);mr=nt.nodes.new('ShaderNodeMapRange');mr.inputs['From Min'].default_value=.52;mr.inputs['From Max'].default_value=.72;mx=nt.nodes.new('ShaderNodeMix');mx.data_type='RGBA';L=nt.links.new;L(tc.outputs['Generated'],sp.inputs[0]);L(sp.outputs[1],r.inputs[0]);L(tc.outputs['Generated'],mp.inputs[0]);mp.inputs['Scale'].default_value=(1.6,5.5,1);L(mp.outputs[0],no.inputs[0]);L(no.outputs[0],mr.inputs[0]);L(mr.outputs[0],mx.inputs[0]);L(r.outputs[0],mx.inputs[6]);mx.inputs[7].default_value=(1,.62,.42,1);L(mx.outputs[2],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=.62;b.inputs['Base Color'].default_value=(0,0,0,1)
  bpy.ops.mesh.primitive_plane_add(size=1);o=bpy.context.object;o.scale=(90,76,1);o.rotation_euler=(math.pi/2,0,0);o.location=(0,40,8);o.data.materials.append(m)
  kure((4,38,3.4),(2.3,.1,2.3),mat('gu',Base_Color=(0,0,0),Emission_Color=(1,.72,.36),Emission_Strength=3.2))
  pen=mat('pen',Base_Color=(0,0,0),Emission_Color=(1,.62,.25),Emission_Strength=3);kp=mat('kp',Base_Color=(.05,.05,.09),Roughness=.2)
  PN={True:[],False:[]}
  for k in range(52):
    y=random.uniform(8,30);x=random.uniform(-17,17)*(y/22+.35);h=random.uniform(4.0,8.4)-y*.02;w=random.uniform(2.2,3.6);t=random.uniform(.7,1.2);kutu((x,y,h/2-12.5),(w,2.4,h+12),mat('bn%d'%k,Base_Color=(.36*t,.20*t,.20*t),Roughness=.9),.03)
    for i in range(3):
      for j in range(-7,int(h)):PN[random.random()<.24].append((x+(i-1)*w*.29,y-1.22,j-5.9))
    if k%2:sil((x+.4,y-.6,h-6.5+.35),.30,.7,mat('dp%d'%k,Base_Color=(.42,.36,.40),Roughness=.5),.03)
    if k%3==0:o=kure((x-.6,y-.9,h-6.5+.45),(.34,.10,.34),mat('cn%d'%k,Base_Color=(.65,.58,.60),Roughness=.5),(.5,0,.4))
  for q,mt in((True,pen),(False,kp)):
    me=bpy.data.meshes.new('p');V=[];F_=[]
    for x,y,z in PN[q]:n=len(V);V+=[(x-.21,y,z-.29),(x+.21,y,z-.29),(x+.21,y,z+.29),(x-.21,y,z+.29)];F_.append((n,n+1,n+2,n+3))
    me.from_pydata(V,[],F_);o=bpy.data.objects.new('p',me);me.materials.append(mt);sc.collection.objects.link(o)
  alan((9,34,7),(0,8,-3),9000,(1,.50,.24),6);alan((-9,-6,9),(0,14,-4),1500,(.55,.45,1),8)
  kam((0,-10,.4),(0,20,1.4),44,1680,1920);sc.camera.data.dof.use_dof=True;sc.camera.data.dof.focus_distance=9;sc.camera.data.dof.aperture_fstop=.12
sc.render.filepath=O+K+'.png';sc.render.resolution_percentage=PR;bpy.ops.render.render(write_still=True)
