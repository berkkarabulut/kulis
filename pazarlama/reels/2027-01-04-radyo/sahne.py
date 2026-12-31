"""python3 sahne.py radyo|studyo 0|1 S (0 kapalı, 1 ışıklar yanık)"""
import bpy,math,random,sys
from mathutils import Vector
K,ON,S=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);O='/home/claude/is/radyo/'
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

def res(n,yol,guc):  # ışıklı baskı
  m=bpy.data.materials.new(n);m.use_nodes=True;nt=m.node_tree;b=nt.nodes['Principled BSDF'];t=nt.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(yol);nt.links.new(t.outputs[0],b.inputs['Base Color']);nt.links.new(t.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=guc;b.inputs['Roughness'].default_value=.25;return m
def levha(l,w,h,m):  # öne (−Y) bakan düz levha
  bpy.ops.mesh.primitive_plane_add(size=1);o=bpy.context.object;o.scale=(w,h,1);o.rotation_euler=(math.pi/2,0,0);o.location=l;o.data.materials.append(m);return o
px=mat('px',Metallic=1,Base_Color=(.80,.58,.30),Roughness=.28);sy=mat('sy',Base_Color=(.015,.015,.018),Roughness=.4);X90=(math.pi/2,0,0)
if K=='radyo':
  bg.default_value=(.010,.014,.032,1);sc.view_settings.exposure=.6
  ah=gur(mat('ah',Roughness=.28,Coat_Weight=.8),2.2,(.115,.034,.012),(.30,.105,.036),.05,30,(1,1,9));ms=gur(mat('ms',Roughness=.4,Coat_Weight=.3),2,(.09,.045,.025),(.17,.085,.045),.08,20,(1,9,1));dv=gur(mat('dv',Roughness=.95),3,(.10,.13,.20),(.13,.16,.24),.15,40)
  kutu((0,2.6,1),(12,.1,12),dv,0);kutu((0,.6,-1.62),(12,4.4,.16),ms,.04)
  kutu((0,.35,0),(3.5,1.2,2.95),ah,.30);kutu((0,-.24,0),(3.16,.08,2.62),mat('ic',Base_Color=(.16,.10,.055),Roughness=.7),.12)
  bez=gur(mat('bez',Roughness=1),60,(.42,.28,.14),(.62,.45,.25),.5,160);kutu((0,-.27,.42),(2.86,.06,1.46),bez,.08)
  for i in range(9):kutu((-1.2+i*.3,-.32,.42),(.045,.07,1.50),px,.015)
  kutu((0,-.29,-.62),(2.9,.06,.60),px,.05);levha((0,-.325,-.62),2.72,.61*.80,res('kd',O+'kadran.png',2.6 if ON else .04))
  for x in(-1.12,1.12):sil((x,-.40,-1.12),.19,.22,mat('dg%d'%x,Base_Color=(.75,.62,.44),Roughness=.3,Coat_Weight=1),.03,rot=X90);sil((x,-.30,-1.12),.235,.05,px,.01,rot=X90)
  for x in(-.3,0,.3):kutu((x,-.36,-1.12),(.2,.16,.12),mat('tu%d'%(x*10),Base_Color=(.75,.62,.44),Roughness=.3,Coat_Weight=1),.03)
  bpy.ops.curve.primitive_bezier_circle_add(radius=.01)
  sil((1.35,.6,2.7),.014,2.8,px,0,rot=(0,.28,0))  # anten
  # su bardağı ve gözlük yerine küçük kitap
  kutu((-1.55,-.75,-1.45),(1.0,.72,.14),mat('kt',Base_Color=(.30,.05,.07),Roughness=.6),.02,(0,0,.2));kutu((-1.52,-.74,-1.33),(.92,.66,.10),mat('kt2',Base_Color=(.08,.16,.24),Roughness=.6),.02,(0,0,-.1))
  # duvarda pencereden sızan ışık
  l=bpy.data.lights.new('p','SPOT');l.energy=1500;l.color=(.36,.52,1);l.spot_size=.55;l.spot_blend=.1;l.shadow_soft_size=.04;o=bpy.data.objects.new('p',l);o.location=(-6,-6,6.5);o.rotation_euler=(Vector((.6,2.6,2.9))-Vector(o.location)).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(o)
  for i in range(3):kutu((-4.4+i*.52-.3,-3.7,5.0),(.06,.06,3),sy,0);
  kutu((-4.2,-3.7,5.0),(3,.06,.06),sy,0)
  alan((-4,-5,2.6),(0,0,0),110,(.40,.54,1),1.2);alan((3.4,-3.4,-1.0),(0,0,-.4),46,(1,.42,.26),.6)
  if ON:alan((0,-1.6,-.7),(0,0,-.6),9,(1,.66,.30),2.4,.5);alan((0,-1.2,-.62),(0,-1.2,-3),14,(1,.66,.30),2.4,.6)
  kam((0,-11.5,.95),(0,.2,.75),21.5)
if K=='studyo':
  bg.default_value=(.008,.008,.014,1);sc.view_settings.exposure=.6
  sn=gur(mat('sn',Roughness=1),20,(.030,.026,.036),(.050,.042,.056),.5,90)
  kutu((0,3.0,1),(14,.1,14),sn,0)
  for i in range(-6,7):
    for j in range(-7,12):
      bpy.ops.mesh.primitive_cone_add(vertices=4,radius1=.44,radius2=0,depth=.42,location=(i*.62,2.75,j*.62),rotation=(math.pi/2,0,0));o=bpy.context.object;o.data.materials.append(sn);o.rotation_euler=(math.pi/2,math.pi/4,0)
  kutu((0,2.30,3.05),(2.9,.34,.98),sy,.06);levha((0,2.12,3.05),2.66,.745,res('yy',O+'yayin.png',5.5 if ON else .05))
  # masa ve mikser
  ms=gur(mat('ms',Roughness=.4),2,(.035,.028,.028),(.06,.048,.045),.05,20);kutu((0,-1.8,-2.35),(12,8.6,.16),ms,.03)
  kutu((.2,.55,-2.08),(3.9,1.9,.24),mat('mk',Metallic=.6,Base_Color=(.06,.06,.07),Roughness=.5),.05,(.16,0,0))
  random.seed(3)
  for i in range(12):
    x=-1.52+i*.31;y=random.uniform(-.1,.5);kutu((x,.25,-1.985),(.022,.9,.02),sy,0,(.16,0,0));kutu((x,.25+y-.2,-1.93+.16*(y-.2)),(.15,.24,.10),mat('fd%d'%i,Base_Color=(.75,.70,.66) if i%4 else (.85,.20,.10),Roughness=.4),.02,(.16,0,0))
    for k in range(2):sil((x,.95+k*.28,-1.82+k*.045),.075,.09,mat('po%d%d'%(i,k),Base_Color=(.5,.48,.5),Roughness=.4),.01,rot=(.16,0,0))
    n=random.randint(3,8)
    for k in range(n):kutu((x+.09,-.12+k*.07,-1.985+k*.011),(.035,.045,.02),mat('le%d%d'%(i,k),Base_Color=(0,0,0),Emission_Color=((.1,1,.3) if k<5 else (1,.6,.1)),Emission_Strength=3.5 if ON else .15),0,(.16,0,0))
  # mikrofon
  me=mat('me',Metallic=1,Base_Color=(.60,.55,.52),Roughness=.32);g=mat('gr',Metallic=1,Base_Color=(.45,.42,.40),Roughness=.42)
  nt=g.node_tree;w=nt.nodes.new('ShaderNodeTexVoronoi');w.inputs['Scale'].default_value=34;bu=nt.nodes.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.9;bu.inputs['Distance'].default_value=.03;tc=nt.nodes.new('ShaderNodeTexCoord');nt.links.new(tc.outputs['Object'],w.inputs[0]);nt.links.new(w.outputs[0],bu.inputs['Height']);nt.links.new(bu.outputs[0],nt.nodes['Principled BSDF'].inputs['Normal'])
  mx=(.25,-.4);sil((*mx,-.30),.42,1.05,me,.05);sil((*mx,.56),.43,.70,g,.05)
  bpy.ops.mesh.primitive_uv_sphere_add(radius=.43,location=(*mx,.91),segments=64,ring_count=32);ekle(bpy.context.object,g);sil((*mx,.22),.455,.07,px,.01);sil((*mx,-.86),.30,.14,sy,.03)
  for a in range(12):
    q=a/12*2*math.pi;sil((mx[0]+.66*math.cos(q),mx[1]+.0,-.05+0*q),.012,1.3,sy,0) if a in(0,6) else None
  bpy.ops.mesh.primitive_torus_add(major_radius=.68,minor_radius=.035,location=(*mx,.62));ekle(bpy.context.object,sy);bpy.ops.mesh.primitive_torus_add(major_radius=.60,minor_radius=.035,location=(*mx,-.72));ekle(bpy.context.object,sy)
  for a in(.9,2.3,4.0,5.4):sil((mx[0]+.63*math.cos(a),mx[1]+.63*math.sin(a),-.05),.012,1.34,sy,0)
  def cub(a,b,r,m):a,b=Vector(a),Vector(b);d=b-a;bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=d.length,location=(a+b)/2);o=bpy.context.object;o.rotation_euler=d.to_track_quat('Z','Y').to_euler();ekle(o,m)
  cub((mx[0],mx[1],-.85),(mx[0]+.05,mx[1]+.2,-1.35),.05,sy);cub((mx[0]+.05,mx[1]+.2,-1.35),(3.6,.9,-.5),.06,sy)
  # masada parlayan telefon
  kutu((-1.35,-1.25,-1.80),(.74,.07,1.5),sy,.05,(-.32,0,.18));t=kutu((-1.36,-1.30,-1.795),(.67,.05,1.41),sy,.03,(-.32,0,.18));e=levha((0,0,0),.67,1.41,res('ek',O+'tel.png',1.15));q=t.matrix_basis.copy();bpy.context.view_layer.update();from mathutils import Matrix;e.matrix_world=t.matrix_world@Matrix.Translation((0,-.03,0))@Matrix.Rotation(math.pi/2,4,'X')@Matrix.Diagonal((.67,1.41,1,1))
  alan((-1.3,-2.0,-1.4),(.2,-.4,.4),20,(1,.42,.26),.7);alan((4.5,-3,3),(.2,0,.3),190,(.42,.52,1),.7);alan((-4,1.6,1.8),(.2,-.4,.3),80,(1,.75,.5),.5)
  if ON:alan((0,1.7,3.05),(.1,-1.2,.2),120,(1,.10,.05),2.6,.7)
  kam((0,-10.5,.55),(0,.4,.75),25.5)
sc.render.filepath=O+K+str(ON)+'.png'
if len(sys.argv)>4:sc.render.resolution_percentage=int(sys.argv[4])
bpy.ops.render.render(write_still=True)
