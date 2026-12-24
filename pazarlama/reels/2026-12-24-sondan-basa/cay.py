import bpy,math,random
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;random.seed(4)
def mat(n,**k):
  m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF']
  for a,v in k.items():b.inputs[a.replace('_',' ')].default_value=v
  return m
def lathe(ad,P,m,loc,N=96):
  vs=[];fs=[]
  for r,z in P:
    for i in range(N):a=2*math.pi*i/N;vs.append((r*math.cos(a),r*math.sin(a),z))
  for j in range(len(P)-1):
    for i in range(N):fs.append((j*N+i,j*N+(i+1)%N,(j+1)*N+(i+1)%N,(j+1)*N+i))
  me=bpy.data.meshes.new(ad);me.from_pydata(vs,[],fs);me.shade_smooth();me.materials.append(m);o=bpy.data.objects.new(ad,me);o.location=loc;sc.collection.objects.link(o)
  s=o.modifiers.new('s','SUBSURF');s.levels=s.render_levels=2;return o
cam=mat('cam',Base_Color=(1,1,1,1),Roughness=0,IOR=1.45,Transmission_Weight=1)
cay=mat('cay',Base_Color=(.62,.085,.012,1),Roughness=0,IOR=1.33,Transmission_Weight=1)
por=mat('por',Base_Color=(.78,.72,.66,1),Roughness=.18,Coat_Weight=.6);kir=mat('kir',Base_Color=(.55,.03,.03,1),Roughness=.3);met=mat('met',Base_Color=(.8,.76,.7,1),Metallic=1,Roughness=.16)
D=[(.0,.06),(.62,.06),(.74,.14),(.80,.40),(.76,.75),(.64,1.15),(.60,1.45),(.66,1.80),(.80,2.12),(.86,2.28)]
ic=[(r-.055,z) for r,z in reversed(D[2:])]+[(.60,.22),(.0,.20)]
def bardak(x,y,dol):
  lathe('b',D+[(.835,2.31)]+ic,cam,(x,y,.17))
  s=[(r-.058,z) for r,z in D[2:] if z<dol];s=[(.0,.205),(.58,.225)]+s;r=s[-1][0];lathe('c',s+[(r+.012,dol),(0,dol)],cay,(x,y,.17))
  lathe('t',[(0,.10),(.7,.10),(.95,.13),(1.32,.26),(1.36,.25),(1.0,.03),(.7,0),(0,0)],por,(x,y,.06))
  lathe('h',[(1.20,.222),(1.26,.243)],kir,(x,y,.068))
bardak(-1.15,0,1.92);bardak(1.35,.75,1.35)
# kaşık
bpy.ops.mesh.primitive_uv_sphere_add(radius=.2,location=(-.25,-1.0,.36));o=bpy.context.object;o.scale=(1.5,.85,.3);o.rotation_euler=(0,.1,-.5);o.data.materials.append(met);o.data.shade_smooth()
bpy.ops.mesh.primitive_cylinder_add(radius=.04,depth=1.7,location=(.75,-1.55,.42),rotation=(math.pi/2,.04,1.07));o=bpy.context.object;o.data.materials.append(met);o.data.shade_smooth()
# masa
ah=mat('ahsap',Roughness=.38);n=ah.node_tree;w=n.nodes.new('ShaderNodeTexNoise');w.inputs['Scale'].default_value=2.2;w.inputs['Detail'].default_value=8;mp=n.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(.35,5,1);tc=n.nodes.new('ShaderNodeTexCoord');cr=n.nodes.new('ShaderNodeValToRGB');cr.color_ramp.elements[0].color=(.07,.025,.012,1);cr.color_ramp.elements[0].position=.3;cr.color_ramp.elements[1].color=(.27,.115,.05,1);cr.color_ramp.elements[1].position=.7
n.links.new(tc.outputs['Object'],mp.inputs['Vector']);n.links.new(mp.outputs['Vector'],w.inputs['Vector']);n.links.new(w.outputs['Fac'],cr.inputs['Fac']);n.links.new(cr.outputs['Color'],n.nodes['Principled BSDF'].inputs['Base Color'])
bpy.ops.mesh.primitive_plane_add(size=1,location=(0,3,0));o=bpy.context.object;o.scale=(24,13,1);bpy.ops.object.transform_apply(scale=True,location=False);o.data.materials.append(ah)
# akşam, arkada ışıklar ve deniz
def em(c,s):
  m=mat('e',Base_Color=(0,0,0,1));b=m.node_tree.nodes['Principled BSDF'];b.inputs['Emission Color'].default_value=(*c,1);b.inputs['Emission Strength'].default_value=s;return m
g=em((1,1,1),1);nt=g.node_tree;tc=nt.nodes.new('ShaderNodeTexCoord');sp=nt.nodes.new('ShaderNodeSeparateXYZ');cr=nt.nodes.new('ShaderNodeValToRGB');e=cr.color_ramp.elements;e[0].position=.40;e[0].color=(.035,.03,.085,1);e[1].position=.80;e[1].color=(.10,.09,.26,1);q=e.new(.50);q.color=(1,.33,.10,1);q=e.new(.485);q.color=(.20,.07,.09,1);q=e.new(.60);q.color=(.55,.17,.20,1)
nt.links.new(tc.outputs['Generated'],sp.inputs['Vector']);nt.links.new(sp.outputs['Y'],cr.inputs['Fac']);nt.links.new(cr.outputs['Color'],nt.nodes['Principled BSDF'].inputs['Emission Color'])
bpy.ops.mesh.primitive_plane_add(size=1,location=(0,40,3),rotation=(math.pi/2,0,0));o=bpy.context.object;o.scale=(90,46,1);o.data.materials.append(g)
for i in range(34):
  bpy.ops.mesh.primitive_uv_sphere_add(radius=random.uniform(.08,.17),segments=12,ring_count=8,location=(random.uniform(-13,13),random.uniform(24,34),random.uniform(-.6,2.7)));bpy.context.object.data.materials.append(em(random.choice([(1,.55,.18),(1,.72,.38),(1,.32,.14),(.6,.75,1)]),random.uniform(8,22)))
def isik(loc,h,en,c,s):
  l=bpy.data.lights.new('l','AREA');l.energy=en;l.color=c;l.size=s;o=bpy.data.objects.new('l',l);o.location=loc;o.rotation_euler=(Vector(h)-Vector(loc)).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(o)
isik((-5,5,5),(0,0,1),420,(1,.58,.30),2.5);isik((5,-3,5),(0,0,1),160,(1,.78,.6),2);isik((0,7,2),(0,0,1),160,(1,.45,.2),4)
wd=bpy.data.worlds.new('w');sc.world=wd;wd.use_nodes=True;wd.node_tree.nodes['Background'].inputs[0].default_value=(.10,.05,.07,1)
c=bpy.data.cameras.new('c');c.lens=48;co=bpy.data.objects.new('c',c);co.location=(-.4,-7.6,3.5);co.rotation_euler=(Vector((.12,.3,1.25))-co.location).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(co);sc.camera=co;c.dof.use_dof=True;c.dof.focus_distance=7.7;c.dof.aperture_fstop=.35
sc.render.engine='CYCLES';sc.cycles.samples=160;sc.cycles.use_denoising=True;sc.cycles.max_bounces=14;sc.cycles.transmission_bounces=12;sc.cycles.sample_clamp_indirect=4
sc.render.resolution_x=840;sc.render.resolution_y=630;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=.35;sc.render.image_settings.file_format='JPEG';sc.render.image_settings.quality=94;sc.render.filepath='/tmp/r/cay.jpg'
bpy.ops.render.render(write_still=True)
