import bpy,math,random,sys
from mathutils import Vector
MOD,W,H,S,OUT=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),sys.argv[5]  # A yakın, B geniş, K kol (saydam)
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;random.seed(3)
def mat(n,**k):
  m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF']
  for a,v in k.items():b.inputs[a.replace('_',' ')].default_value=v
  return m
def puruz(m,sc_,g,det=6,renk=None):
  nt=m.node_tree;b=nt.nodes['Principled BSDF'];tc=nt.nodes.new('ShaderNodeTexCoord');n=nt.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=sc_;n.inputs['Detail'].default_value=det;bu=nt.nodes.new('ShaderNodeBump');bu.inputs['Strength'].default_value=g;bu.inputs['Distance'].default_value=.02;nt.links.new(tc.outputs['Object'],n.inputs['Vector']);nt.links.new(n.outputs[0],bu.inputs['Height']);nt.links.new(bu.outputs[0],b.inputs['Normal'])
  if renk:
    r=nt.nodes.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.35;r.color_ramp.elements[1].position=.7;r.color_ramp.elements[0].color=(*renk[0],1);r.color_ramp.elements[1].color=(*renk[1],1);nt.links.new(n.outputs[0],r.inputs[0]);nt.links.new(r.outputs[0],b.inputs['Base Color'])
govde=mat('govde',Base_Color=(.055,.20,.185,1),Roughness=.42,Coat_Weight=.35,Coat_Roughness=.2);puruz(govde,38,.12,3)
yatak=mat('yatak',Base_Color=(.022,.028,.03,1),Roughness=.45,Metallic=.3);krom=mat('krom',Base_Color=(.78,.76,.72,1),Metallic=1,Roughness=.20);firca=mat('firca',Base_Color=(.62,.58,.52,1),Metallic=1,Roughness=.36)
kara=mat('kara',Base_Color=(.012,.012,.014,1),Roughness=.28,Coat_Weight=.4);cam=mat('cam',Base_Color=(.008,.006,.006,1),Roughness=.10);kag=mat('kag',Base_Color=(.84,.81,.74,1),Roughness=.7,Specular_IOR_Level=.2);kizil=mat('kizil',Base_Color=(.75,.07,.03,1),Roughness=.3,Coat_Weight=.6)
def kutu(l,s,m,b=.06,rot=None,seg=6):
  bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;o.scale=s;bpy.ops.object.transform_apply(scale=True);o.data.materials.append(m);q=o.modifiers.new('b','BEVEL');q.width=b;q.segments=seg;q.limit_method='NONE';o.location=l
  if rot:o.rotation_euler=rot
  o.data.shade_smooth();return o
def yuvkutu(l,s,r,m,pah=.04):  # üstten yuvarlak köşeli levha
  c=bpy.data.curves.new('c','CURVE');c.dimensions='2D';c.fill_mode='BOTH';c.extrude=s[2]/2-pah;c.bevel_depth=pah;c.bevel_resolution=5;P=[]
  for k,(sx,sy) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)]):
    for i in range(13):a=math.pi/2*(k+i/12);P.append((sx*(s[0]/2-pah-r)+r*math.cos(a),sy*(s[1]/2-pah-r)+r*math.sin(a),0,1))
  sp=c.splines.new('POLY');sp.points.add(len(P)-1);sp.points.foreach_set('co',[v for p in P for v in p]);sp.use_cyclic_u=True
  o=bpy.data.objects.new('l',c);o.location=l;c.materials.append(m);sc.collection.objects.link(o);return o
def sil(l,r,h,m,b=.02,rot=(0,0,0),v=64):
  bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,location=l,rotation=rot,vertices=v);o=bpy.context.object;o.data.materials.append(m);q=o.modifiers.new('b','BEVEL');q.width=b;q.segments=4;q.limit_method='ANGLE';o.data.shade_smooth();return o
def egri(P,r,m,rad=None):
  c=bpy.data.curves.new('e','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=5;c.resolution_u=16;s=c.splines.new('NURBS');s.points.add(len(P)-1)
  for i,p in enumerate(P):s.points[i].co=(*p,1);s.points[i].radius=rad[i] if rad else 1
  s.use_endpoint_u=True;s.order_u=4;o=bpy.data.objects.new('e',c);c.materials.append(m);sc.collection.objects.link(o);return o
Z=1.0 # makine üst yüzü
if MOD=='K':
  # kol: uç (0,0), menteşe (0,1.1)
  egri([(0,.13,Z+.10),(0,.3,Z+.16),(0,.7,Z+.20),(0,1.1,Z+.22)],.028,firca)
  bpy.ops.mesh.primitive_cone_add(radius1=.034,radius2=.004,depth=.2,location=(0,.1,Z+.09),rotation=(math.pi/2,0,0));bpy.context.object.data.materials.append(kizil);bpy.context.object.data.shade_smooth()
  kutu((0,.26,Z+.15),(.09,.17,.08),kizil,.025);sil((0,1.1,Z+.24),.125,.12,firca,.03);sil((0,1.1,Z+.32),.06,.06,krom,.015)
else:
  yuvkutu((0,.05,Z/2),(3.1,4.6,Z),.30,govde,.09)
  yuvkutu((0,-.565,Z-.02),(2.26,2.98,.08),.08,firca,.02);yuvkutu((0,-.565,Z+.0),(2.14,2.86,.08),.06,yatak,.01)
  kutu((0,-.6,Z+.045),(1.9,2.75,.02),kag,.002)
  for y in(.80,-1.97):sil((0,y,Z+.12),.105,2.2,krom,.02,(0,math.pi/2,0));[kutu((x,y,Z+.09),(.10,.30,.26),govde,.03) for x in(-1.13,1.13)]
  kutu((0,.80,Z+.14),(.34,.26,.20),yatak,.04)
  yuvkutu((0,1.38,Z+.02),(2.76,.88,.10),.10,krom,.03);yuvkutu((0,1.38,Z+.055),(2.62,.74,.06),.07,cam,.01)
  for x in(-.5,0,.5):sil((x,2.06,Z+.03),.10,.08,krom,.02);bpy.ops.mesh.primitive_uv_sphere_add(radius=.07,location=(x,2.06,Z+.06));bpy.context.object.data.materials.append(mat('l%f'%x,Base_Color=[(.05,.5,.12,1),(.7,.35,.02,1),(.6,.03,.02,1)][round(x*2)+1],Roughness=.15,Coat_Weight=1))
  for x in(-1.36,1.36):
    for y in(2.16,-2.06):sil((x,y,Z+.02),.055,.05,krom,.015);kutu((x,y,Z+.047),(.075,.012,.012),yatak,.002,(0,0,random.random()*3))
  for y in(.35,-.35,-1.05):
    sil((1.33,y,Z+.06),.13,.16,kara,.03);kutu((1.33,y+.05,Z+.145),(.016,.11,.01),kizil,.002)
    sil((-1.33,y,Z+.02),.055,.06,krom,.01);sil((-1.33,y+.03,Z+.12),.026,.22,krom,.012,(-.5,0,0))
  # masa
  ah=mat('ahsap',Roughness=.38,Coat_Weight=.25,Coat_Roughness=.25);nt=ah.node_tree;b=nt.nodes['Principled BSDF'];tc=nt.nodes.new('ShaderNodeTexCoord');mp=nt.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1.7,.10,1);n1=nt.nodes.new('ShaderNodeTexNoise');n1.inputs['Scale'].default_value=2.2;n1.inputs['Detail'].default_value=9;n1.inputs['Distortion'].default_value=1.4;n2=nt.nodes.new('ShaderNodeTexNoise');n2.inputs['Scale'].default_value=26;n2.inputs['Detail'].default_value=5;mx=nt.nodes.new('ShaderNodeMath');mx.operation='MULTIPLY_ADD';mx.inputs[1].default_value=.35;r=nt.nodes.new('ShaderNodeValToRGB');E=r.color_ramp.elements;E[0].position=.42;E[0].color=(.035,.013,.007,1);E[1].position=.86;E[1].color=(.17,.068,.030,1)
  nt.links.new(tc.outputs['Object'],mp.inputs[0]);nt.links.new(mp.outputs[0],n1.inputs[0]);nt.links.new(mp.outputs[0],n2.inputs[0]);nt.links.new(n2.outputs[0],mx.inputs[0]);nt.links.new(n1.outputs[0],mx.inputs[2]);nt.links.new(mx.outputs[0],r.inputs[0]);nt.links.new(r.outputs[0],b.inputs['Base Color']);bu=nt.nodes.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.12;nt.links.new(mx.outputs[0],bu.inputs['Height']);nt.links.new(bu.outputs[0],b.inputs['Normal'])
  o=kutu((0,0,-.25),(24,34,.5),ah,.02)
  # telefon (ekran kapalı)
  a=math.radians(7);tl=yuvkutu((-1.733,-4.69,.10),(2.25,4.6,.20),.34,kara,.05);tl.rotation_euler=(0,0,a);tl=yuvkutu((-1.733,-4.69,.176),(2.12,4.47,.06),.29,cam,.004);tl.rotation_euler=(0,0,a)
  # kupa
  ku=mat('kupa',Base_Color=(.80,.74,.64,1),Roughness=.25,Coat_Weight=.6);kx,ky=2.62,3.55;sil((kx,ky,.03),.95,.06,ku,.02)
  bpy.ops.mesh.primitive_cylinder_add(radius=.62,depth=1.15,location=(kx,ky,.63),vertices=96,end_fill_type='NOTHING');o=bpy.context.object;o.data.materials.append(ku);q=o.modifiers.new('s','SOLIDIFY');q.thickness=.07;q.offset=-1;q=o.modifiers.new('b','BEVEL');q.width=.025;q.segments=4;o.data.shade_smooth();sil((kx,ky,.95),.56,.04,mat('kahve',Base_Color=(.035,.012,.005,1),Roughness=.08),.005);egri([(kx+.50,ky-.42,.95),(kx+.95,ky-.75,.95),(kx+1.0,ky-.80,.35),(kx+.52,ky-.45,.32)],.07,ku)
  # dosya ve kâğıtlar
  kutu((-2.75,3.9,.03),(2.5,3.4,.05),mat('dosya',Base_Color=(.55,.34,.13,1),Roughness=.7),.01,(0,0,.22));kutu((-2.6,3.75,.075),(2.2,3.0,.02),kag,.004,(0,0,.13))
  # kablo ve parmak mandalı
  egri([(1.5,-.9,.5),(2.0,-.9,.45),(2.5,-1.2,.06),(3.1,-.4,.05),(3.5,.6,.05),(2.9,1.3,.05),(2.3,.8,.05),(2.6,.1,.05),(3.3,-.9,.05),(3.4,-1.9,.05)],.045,kara);kutu((3.38,-2.25,.14),(.34,.72,.26),kara,.09,(0,0,.12));kutu((3.36,-2.15,.285),(.18,.34,.03),kizil,.01,(0,0,.12))
def isik(loc,h,en,c,s):
  l=bpy.data.lights.new('l','AREA');l.energy=en;l.color=c;l.size=s;o=bpy.data.objects.new('l',l);o.location=loc;o.rotation_euler=(Vector(h)-Vector(loc)).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(o)
isik((-4.2,5.2,7.5),(-.1,-.6,0),900,(1,.80,.58),1.6);isik((6,-6,8),(0,-3,0),210,(1,.55,.42),4);isik((0,9,5),(0,0,1),150,(.6,.75,1),5)
wd=bpy.data.worlds.new('w');sc.world=wd;wd.use_nodes=True;wd.node_tree.nodes['Background'].inputs[0].default_value=(.05,.045,.05,1)
c=bpy.data.cameras.new('c');c.type='ORTHO';c.sensor_fit='HORIZONTAL';co=bpy.data.objects.new('c',c);sc.collection.objects.link(co);sc.camera=co
G,cy={'A':(3.0,0),'B':(7.8,-1.878),'K':(.6,.58)}[MOD];c.ortho_scale=G;co.location=(0,cy,30)
sc.render.engine='CYCLES';sc.cycles.max_bounces=6;sc.render.resolution_x=W;sc.render.resolution_y=H;sc.render.filepath=OUT;sc.render.film_transparent=MOD=='K'
sc.cycles.samples=S;sc.cycles.use_denoising=True;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=.55;sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGBA' if MOD=='K' else 'RGB'
bpy.ops.render.render(write_still=True)
