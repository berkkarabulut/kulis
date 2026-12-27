import bpy,math,random,sys
from mathutils import Vector,noise
K=sys.argv[1];S=int(sys.argv[2]);R=int(sys.argv[3])
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;random.seed(5)
def mat(n,**k):
  m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF']
  for a,v in k.items():b.inputs[a.replace('_',' ')].default_value=v
  return m
def nd(m,t,**k):
  x=m.node_tree.nodes.new(t)
  for a,v in k.items():
    if a in x.inputs:x.inputs[a].default_value=v
    else:setattr(x,a,v)
  return x
def ln(m,a,b):m.node_tree.links.new(a,b)
def ramp(m,st):
  r=m.node_tree.nodes.new('ShaderNodeValToRGB');e=r.color_ramp.elements
  while len(e)>1:e.remove(e[-1])
  e[0].position=st[0][0];e[0].color=(*st[0][1],1)
  for p,c in st[1:]:q=e.new(p);q.color=(*c,1)
  return r
def kure(m,r=1,seg=256):
  bpy.ops.mesh.primitive_uv_sphere_add(radius=r,segments=seg,ring_count=seg//2);o=bpy.context.object;o.data.shade_smooth();o.data.materials.append(m);return o
def atmos(renk,guc,r=1.035):
  m=bpy.data.materials.new('a');m.use_nodes=True;n=m.node_tree;n.nodes.clear();o=n.nodes.new('ShaderNodeOutputMaterial');mx=n.nodes.new('ShaderNodeMixShader');t=n.nodes.new('ShaderNodeBsdfTransparent');d=n.nodes.new('ShaderNodeBsdfDiffuse');d.inputs[0].default_value=(*renk,1);lw=n.nodes.new('ShaderNodeLayerWeight');lw.inputs[0].default_value=.35
  p=n.nodes.new('ShaderNodeMath');p.operation='POWER';p.inputs[1].default_value=3.2;q=n.nodes.new('ShaderNodeMath');q.operation='MULTIPLY';q.inputs[1].default_value=guc
  n.links.new(lw.outputs['Facing'],p.inputs[0]);n.links.new(p.outputs[0],q.inputs[0]);n.links.new(q.outputs[0],mx.inputs[0]);n.links.new(t.outputs[0],mx.inputs[1]);n.links.new(d.outputs[0],mx.inputs[2]);n.links.new(mx.outputs[0],o.inputs[0]);return kure(m,r)
gunes=(-4,-3.2,2.2);en=5.2;cam=6.0
def tc(m):return nd(m,'ShaderNodeTexCoord').outputs['Object']
if K in('dunya','gece'):
  m=mat('d',Roughness=.55);t=nd(m,'ShaderNodeTexImage');t.image=bpy.data.images.load('/home/claude/is/mars/'+('earth-blue-marble.jpg' if K=='dunya' else 'earth-night.jpg'));b=m.node_tree.nodes['Principled BSDF']
  if K=='dunya':ln(m,t.outputs[0],b.inputs['Base Color'])
  else:b.inputs['Base Color'].default_value=(.004,.006,.014,1);ln(m,t.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=2.4
  o=kure(m);o.rotation_euler=(math.radians(33),0,0)if 0 else (0,0,0);lon=34;o.rotation_euler=(math.radians(36),0,math.radians(-90-lon) )
  o.rotation_mode='ZYX';o.rotation_euler=(math.radians(33),0,math.radians(-90-lon+4))
  if K=='dunya':
    c=mat('c',Base_Color=(1,1,1,1),Roughness=1);t=nd(c,'ShaderNodeTexImage');t.image=bpy.data.images.load('/home/claude/is/mars/clouds.png');ln(c,t.outputs[1],c.node_tree.nodes['Principled BSDF'].inputs['Alpha']);q=kure(c,1.008);q.rotation_mode='ZYX';q.rotation_euler=(o.rotation_euler[0],0,o.rotation_euler[2]+.9)
  atmos((.25,.55,1),1.5 if K=='dunya' else .5);en=5.5 if K=='dunya' else .25
elif K=='ay':
  m=mat('m',Roughness=1);co=tc(m);b=m.node_tree.nodes['Principled BSDF'];h=None
  n1=nd(m,'ShaderNodeTexNoise',Scale=1.7,Detail=9,Roughness=.58);r=ramp(m,[(.36,(.10,.10,.11)),(.50,(.22,.215,.21)),(.62,(.40,.39,.38))]);ln(m,co,n1.inputs['Vector']);ln(m,n1.outputs['Fac'],r.inputs[0]);ln(m,r.outputs[0],b.inputs['Base Color'])
  prev=None
  for sc_,d in((3.2,.10),(7,.055),(16,.028),(38,.012)):
    v=nd(m,'ShaderNodeTexVoronoi',Scale=sc_);ln(m,co,v.inputs['Vector']);cr=ramp(m,[(.0,(.25,.25,.25)),(.16,(.30,.30,.30)),(.25,(1,1,1)),(.33,(.62,.62,.62)),(1,(.6,.6,.6))]);ln(m,v.outputs['Distance'],cr.inputs[0]);bp=nd(m,'ShaderNodeBump',Strength=1.0,Distance=d);ln(m,cr.outputs[0],bp.inputs['Height'])
    if prev:ln(m,prev.outputs[0],bp.inputs['Normal'])
    prev=bp
  ln(m,prev.outputs[0],b.inputs['Normal']);kure(m);gunes=(-4,-2.2,1.4);en=6
elif K=='mars':
  m=mat('m',Roughness=1);co=tc(m);b=m.node_tree.nodes['Principled BSDF'];n1=nd(m,'ShaderNodeTexNoise',Scale=1.5,Detail=12,Roughness=.62,Distortion=.5);ln(m,co,n1.inputs['Vector'])
  r=ramp(m,[(.34,(.10,.035,.02)),(.46,(.36,.11,.04)),(.56,(.62,.22,.08)),(.70,(.78,.40,.20))]);ln(m,n1.outputs['Fac'],r.inputs[0])
  sp=nd(m,'ShaderNodeSeparateXYZ');ln(m,co,sp.inputs[0]);n2=nd(m,'ShaderNodeTexNoise',Scale=6,Detail=6);ln(m,co,n2.inputs['Vector']);ad=nd(m,'ShaderNodeMath',operation='MULTIPLY_ADD');ad.inputs[1].default_value=.10;ln(m,n2.outputs['Fac'],ad.inputs[0]);ln(m,sp.outputs[2],ad.inputs[2]);kp=ramp(m,[(.985,(0,0,0)),(1.0,(1,1,1))]);ln(m,ad.outputs[0],kp.inputs[0]);mx=nd(m,'ShaderNodeMix',data_type='RGBA');ln(m,kp.outputs[0],mx.inputs[0]);ln(m,r.outputs[0],mx.inputs[6]);mx.inputs[7].default_value=(.9,.86,.82,1);ln(m,mx.outputs[2],b.inputs['Base Color'])
  bp=nd(m,'ShaderNodeBump',Strength=.7,Distance=.05);ln(m,n1.outputs['Fac'],bp.inputs['Height']);ln(m,bp.outputs[0],b.inputs['Normal']);o=kure(m);o.rotation_euler=(.42,.25,.7);atmos((1,.55,.35),.7,1.02)
elif K=='jupiter':
  m=mat('m',Roughness=1);co=tc(m);b=m.node_tree.nodes['Principled BSDF'];mp=nd(m,'ShaderNodeMapping');mp.inputs['Scale'].default_value=(1.6,1.6,7);ln(m,co,mp.inputs['Vector']);n1=nd(m,'ShaderNodeTexNoise',Scale=2.2,Detail=9,Roughness=.6,Distortion=1.1);ln(m,mp.outputs[0],n1.inputs['Vector']);sp=nd(m,'ShaderNodeSeparateXYZ');ln(m,co,sp.inputs[0])
  ad=nd(m,'ShaderNodeMath',operation='MULTIPLY_ADD');ad.inputs[1].default_value=.17;ln(m,n1.outputs['Fac'],ad.inputs[0]);ln(m,sp.outputs[2],ad.inputs[2]);hf=nd(m,'ShaderNodeMath',operation='MULTIPLY_ADD');hf.inputs[1].default_value=.5;hf.inputs[2].default_value=.458;ln(m,ad.outputs[0],hf.inputs[0])
  C=[(.32,.25,.20),(.55,.45,.36),(.42,.26,.17),(.80,.70,.58),(.86,.80,.70),(.40,.19,.10),(.62,.40,.26),(.90,.84,.74),(.84,.74,.60),(.50,.26,.15),(.78,.62,.46),(.60,.50,.42),(.36,.30,.26)];P=[.02,.12,.20,.27,.34,.385,.43,.49,.55,.60,.68,.80,.95]
  C=[tuple(v**1.75 for v in c) for c in C];r=ramp(m,list(zip(P,C)));ln(m,hf.outputs[0],r.inputs[0]);ln(m,r.outputs[0],b.inputs['Base Color'])
  o=kure(m);o.rotation_euler=(.18,.10,.4)
  le=mat('l',Base_Color=(.34,.10,.05,1),Roughness=1);bpy.ops.mesh.primitive_uv_sphere_add(radius=1,segments=64,ring_count=32);q=bpy.context.object;q.scale=(.165,.05,.085);q.location=(-.20,-.915,-.33);q.rotation_euler=(-.33,.08,-.21);q.data.shade_smooth();q.data.materials.append(le);q.visible_shadow=False;atmos((1,.8,.6),.35,1.012)
elif K=='neptun':
  m=mat('m',Roughness=1);co=tc(m);b=m.node_tree.nodes['Principled BSDF'];mp=nd(m,'ShaderNodeMapping');mp.inputs['Scale'].default_value=(.8,.8,5);ln(m,co,mp.inputs['Vector']);n1=nd(m,'ShaderNodeTexNoise',Scale=1.5,Detail=6,Distortion=.7);ln(m,mp.outputs[0],n1.inputs['Vector']);r=ramp(m,[(.33,(.03,.12,.48)),(.5,(.06,.22,.68)),(.64,(.16,.42,.86)),(.74,(.70,.84,.98))]);ln(m,n1.outputs['Fac'],r.inputs[0]);ln(m,r.outputs[0],b.inputs['Base Color']);o=kure(m);o.rotation_euler=(.3,.45,1);atmos((.35,.6,1),1.1)
elif K=='voyager':
  bey=mat('b',Base_Color=(.80,.78,.74,1),Roughness=.42);alt=mat('a',Base_Color=(.86,.52,.16,1),Metallic=1,Roughness=.28);kar=mat('k',Base_Color=(.03,.03,.035,1),Roughness=.5);gr=mat('g',Base_Color=(.55,.55,.58,1),Metallic=.9,Roughness=.35)
  tb=nd(alt,'ShaderNodeTexNoise',Scale=9,Detail=5);bp=nd(alt,'ShaderNodeBump',Strength=.5,Distance=.05);ln(alt,tb.outputs['Fac'],bp.inputs['Height']);ln(alt,bp.outputs[0],alt.node_tree.nodes['Principled BSDF'].inputs['Normal'])
  P=[];
  N=96
  def lathe(P,m,z=0):
    vs=[(r*math.cos(2*math.pi*i/N),r*math.sin(2*math.pi*i/N),q) for r,q in P for i in range(N)];fs=[(j*N+i,j*N+(i+1)%N,(j+1)*N+(i+1)%N,(j+1)*N+i) for j in range(len(P)-1) for i in range(N)];me=bpy.data.meshes.new('l');me.from_pydata(vs,[],fs);me.shade_smooth();me.materials.append(m);o=bpy.data.objects.new('l',me);sc.collection.objects.link(o);o.parent=root;o.location=(0,0,z);return o
  root=bpy.data.objects.new('r',None);sc.collection.objects.link(root)
  d=lathe([(r/20,.30*(r/20)**2) for r in range(21)]+[(1.0,.27),(.6,.06),(.2,-.04),(0,-.05)],bey);lathe([(.13,.62),(.17,.60),(.17,.56),(0,.52)],bey)
  def cub(a,b,r,m):
    a,b=Vector(a),Vector(b);v=b-a;bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=v.length,vertices=16);o=bpy.context.object;o.parent=root;o.location=(a+b)/2;o.rotation_euler=v.to_track_quat('Z','Y').to_euler();o.data.materials.append(m);o.data.shade_smooth()
  for i in range(3):a=i*2.094;cub((.62*math.cos(a),.62*math.sin(a),.12),(.10*math.cos(a),.10*math.sin(a),.58),.012,gr)
  bpy.ops.mesh.primitive_cylinder_add(radius=.50,depth=.26,vertices=10);o=bpy.context.object;o.parent=root;o.location=(0,0,-.30);o.data.materials.append(alt)
  bpy.ops.mesh.primitive_cylinder_add(radius=.15,depth=.02,vertices=64,rotation=(math.pi/2,0,0));o=bpy.context.object;o.parent=root;o.location=(0,-.49,-.30);dk=mat('dk',Base_Color=(1,.66,.22,1),Metallic=1,Roughness=.16);o.data.materials.append(dk)
  cub((.45,0,-.3),(1.75,.1,-.42),.022,gr);cub((-.45,0,-.3),(-3.9,.5,-.1),.014,gr)
  for x in(1.25,1.5,1.75):
    bpy.ops.mesh.primitive_cylinder_add(radius=.10,depth=.20,rotation=(0,math.pi/2,0));o=bpy.context.object;o.parent=root;o.location=(x,.07,-.40);o.data.materials.append(kar)
  cub((0,.4,-.35),(.1,1.35,-.6),.022,gr);bpy.ops.mesh.primitive_cube_add(size=.3);o=bpy.context.object;o.parent=root;o.location=(.1,1.35,-.62);o.data.materials.append(kar)
  cub((.2,-.3,-.42),(1.5,-1.6,-1.3),.007,gr);cub((-.2,-.3,-.42),(-1.6,-1.5,-1.4),.007,gr)
  root.rotation_euler=(math.radians(40),math.radians(-30),math.radians(-22));gunes=(-4,-5,4);en=5;cam=9.5
s=bpy.data.lights.new('s','SUN');s.energy=en;s.angle=.01;s.color=(1,.95,.88);so=bpy.data.objects.new('s',s);so.rotation_euler=(-Vector(gunes)).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(so)
if K=='voyager':
  l=bpy.data.lights.new('k','SUN');l.energy=1.0;l.color=(.45,.55,1);lo=bpy.data.objects.new('k',l);lo.rotation_euler=(-Vector((5,2,-1))).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(lo)
wd=bpy.data.worlds.new('w');sc.world=wd;wd.use_nodes=True;wd.node_tree.nodes['Background'].inputs[0].default_value=(.006,.007,.012,1)
c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=2.16 if K!='voyager' else 5.4;co=bpy.data.objects.new('c',c);co.location=(0,-10,0) if K!='voyager' else (-.5,-10,0);co.rotation_euler=(math.pi/2,0,0);sc.collection.objects.link(co);sc.camera=co
sc.render.engine='CYCLES';sc.cycles.samples=S;sc.cycles.use_denoising=True;sc.cycles.max_bounces=5;sc.cycles.transparent_max_bounces=8;sc.render.film_transparent=True;sc.render.resolution_x=R;sc.render.resolution_y=R;sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGBA';sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=.3;sc.render.filepath=f'/home/claude/is/mars/{K}.png'
bpy.ops.render.render(write_still=True)
