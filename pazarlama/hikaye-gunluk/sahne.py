"""Blender yardımcıları. Ekran pikseli = birim: X(px),Y(px). Kamera tepeden, 1080 px = 5.6 birim."""
import bpy,math,random,sys
from mathutils import Vector,noise,Matrix
B=1080/5.6
X=lambda p:(p-540)/B
Y=lambda p:(960-p)/B
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;random.seed(4)
def mat(n,**k):
  m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF']
  for a,v in k.items():
    if a=='Base_Color' and len(v)==3:v=(*v,1)
    b.inputs[a.replace('_',' ')].default_value=v
  return m
def gur(m,sc_,r0,r1,bump=0,p=(.35,.7),bs=None,olc=(1,1,1),det=6,dist=.03):
  nt=m.node_tree;b=nt.nodes['Principled BSDF'];tc=nt.nodes.new('ShaderNodeTexCoord');mp=nt.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=olc;n=nt.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=sc_;n.inputs['Detail'].default_value=det;r=nt.nodes.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position,e[1].position=p;e[0].color=(*r0,1);e[1].color=(*r1,1);nt.links.new(tc.outputs['Object'],mp.inputs[0]);nt.links.new(mp.outputs[0],n.inputs[0]);nt.links.new(n.outputs[0],r.inputs[0]);nt.links.new(r.outputs[0],b.inputs['Base Color'])
  if bump:n2=nt.nodes.new('ShaderNodeTexNoise');n2.inputs['Scale'].default_value=bs or sc_;nt.links.new(mp.outputs[0],n2.inputs[0]);bu=nt.nodes.new('ShaderNodeBump');bu.inputs['Strength'].default_value=bump;bu.inputs['Distance'].default_value=dist;nt.links.new(n2.outputs[0],bu.inputs['Height']);nt.links.new(bu.outputs[0],b.inputs['Normal'])
  return m
def ekle(o,m,b=0,seg=4):
  o.data.materials.append(m)
  if b:q=o.modifiers.new('b','BEVEL');q.width=b;q.segments=seg;q.limit_method='ANGLE'
  o.data.shade_smooth();return o
def kutu(l,s,m,b=.03,rot=0):
  bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;o.scale=s;bpy.ops.object.transform_apply(scale=True);o.location=l;o.rotation_euler=(0,0,rot) if not isinstance(rot,tuple) else rot;return ekle(o,m,b)
def sil(l,r,h,m,rot=(0,0,0),b=.02,v=96,r2=None):
  bpy.ops.mesh.primitive_cone_add(radius1=r,radius2=r if r2 is None else r2,depth=h,location=l,rotation=rot,vertices=v);return ekle(bpy.context.object,m,b)
def top(l,r,m,o3=(1,1,1),rot=(0,0,0)):
  bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=l,segments=64,ring_count=40);o=bpy.context.object;o.scale=o3;o.rotation_euler=rot;return ekle(o,m)
def halka(l,R,r,m,rot=(0,0,0)):
  bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,location=l,rotation=rot,major_segments=128,minor_segments=24);return ekle(bpy.context.object,m)
def doku(m,f,em=0,alfa=False):
  nt=m.node_tree;t=nt.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(f);b=nt.nodes['Principled BSDF'];nt.links.new(t.outputs[0],b.inputs['Base Color'])
  if em:nt.links.new(t.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=em
  if alfa:nt.links.new(t.outputs[1],b.inputs['Alpha'])
  return m
def kagit(l,w,h,m,rot=0,kiv=.0,dal=.0,n=80):
  """Dokulu düzlem; kiv: üst ve alt ucun kıvrılması, dal: hafif dalga"""
  bpy.ops.mesh.primitive_grid_add(x_subdivisions=n,y_subdivisions=n*2,size=1);o=bpy.context.object;o.scale=(w,h,1);bpy.ops.object.transform_apply(scale=True)
  if kiv or dal:
    for v in o.data.vertices:
      t=abs(v.co.y)/(h/2);v.co.z=kiv*max(0,(t-.72)/.28)**2+dal*(noise.noise(Vector((v.co.x*.5+l[0],v.co.y*.6,2)))+.5)
    q=o.modifiers.new('k','SOLIDIFY');q.thickness=.012
  o.location=l;o.rotation_euler=(0,0,rot);return ekle(o,m)
def boru(P,r,m,kapali=False):
  c=bpy.data.curves.new('e','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=6;c.resolution_u=14;c.use_fill_caps=True;s=c.splines.new('NURBS');s.points.add(len(P)-1)
  for i,p in enumerate(P):s.points[i].co=(*p,1)
  s.use_endpoint_u=True;s.order_u=4;s.use_cyclic_u=kapali;o=bpy.data.objects.new('e',c);c.materials.append(m);sc.collection.objects.link(o);return o
def isik(loc,h,en,c=(1,1,1),s=2):
  l=bpy.data.lights.new('l','AREA');l.energy=en;l.color=c;l.size=s;o=bpy.data.objects.new('l',l);o.location=loc;o.rotation_euler=(Vector(h)-Vector(loc)).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(o)
def isikler(k=1):isik((-4.5,5.5,7),(0,.3,0),820*k,(1,.82,.62),1.5);isik((6,-5,8),(0,-2,0),260*k,(1,.66,.48),4);isik((0,8,6),(0,0,0),170*k,(.6,.78,1),5)
def cay(x,y,r=.62):
  """Tepeden ince belli çay"""
  por=mat('por',Base_Color=(.86,.82,.76),Roughness=.18,Coat_Weight=.6);kr=mat('kr',Base_Color=(.55,.03,.03),Roughness=.25);sil((x,y,.03),r*1.35,.06,por,b=.03);halka((x,y,.075),r*1.3,.035,por);halka((x,y,.068),r*1.08,.012,kr)
  cam=mat('cam',Base_Color=(1,1,1),Roughness=.02,Transmission_Weight=1,IOR=1.45);ca=mat('cay',Base_Color=(.42,.07,.008),Roughness=.03,Coat_Weight=1,Emission_Color=(.5,.08,.005,1),Emission_Strength=.12);sil((x,y,.72),r*.66,.04,ca,b=0);sil((x,y,.4),r*.60,.62,ca,b=0,r2=r*.655);halka((x,y,.86),r*.72,.022,cam);sil((x,y,.45),r*.70,.8,cam,b=0).visible_shadow=False
  ce=mat('ce',Base_Color=(.8,.8,.82),Metallic=1,Roughness=.15);boru([(x+r*.95,y-r*1.0,.12),(x+r*1.15,y-r*.2,.16),(x+r*1.15,y+r*.7,.14)],.028,ce);top((x+r*1.12,y+r*.95,.14),.10,ce,(.75,1.35,.3))
def kalem(x,y,a,renk=(.55,.05,.04),L=3.0):
  M=Matrix.Translation((x,y,.13))@Matrix.Rotation(a,4,'Z');g=mat('kg',Base_Color=renk,Roughness=.22,Coat_Weight=.7);me=mat('km',Base_Color=(.9,.62,.32),Metallic=1,Roughness=.18)
  for px,ln,r1,r2,m in((0,L*.8,.105,.105,g),(-L*.40-.17,.34,.105,.03,me),(-L*.40-.38,.1,.03,.012,me),(L*.40+.03,.07,.112,.112,me),(L*.40+.12,.16,.07,.07,g),(.2,.05,.110,.110,me)):
    o=sil((0,0,0),r1,ln,m,b=.008,r2=r2);o.matrix_world=M@Matrix.Translation((px,0,0))@Matrix.Rotation(-math.pi/2,4,'Y')
  k=kutu((0,0,0),(L*.26,.05,.035),me,.012);k.matrix_world=M@Matrix.Translation((L*.27,0,.13))
def cikar(out,S=96,dunya=(.06,.05,.05),poz=.5,w=1080,h=1920,persp=None):
  wd=bpy.data.worlds.new('w');sc.world=wd;wd.use_nodes=True;wd.node_tree.nodes['Background'].inputs[0].default_value=(*dunya,1)
  c=bpy.data.cameras.new('c');c.sensor_fit='HORIZONTAL';co=bpy.data.objects.new('c',c);sc.collection.objects.link(co);sc.camera=co
  if persp:co.location=persp[0];co.rotation_euler=(Vector(persp[1])-Vector(persp[0])).to_track_quat('-Z','Y').to_euler();c.angle=persp[2]
  else:c.type='ORTHO';c.ortho_scale=5.6;co.location=(0,0,30)
  sc.render.engine='CYCLES';sc.cycles.max_bounces=7;sc.cycles.samples=S;sc.cycles.use_adaptive_sampling=True;sc.cycles.adaptive_threshold=.02;sc.cycles.use_denoising=True;sc.render.resolution_x=w;sc.render.resolution_y=h;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=poz;sc.render.image_settings.file_format='PNG';sc.render.filepath=out;bpy.ops.render.render(write_still=True)
