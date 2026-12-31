"""Gece yatak odası. python3 sahne.py KAT ISIK S [bölme]  KAT: arka canavar yorgan  ISIK: ay tel sabah"""
import bpy,math,random,sys
from mathutils import Vector,noise
KAT,ISIK,S=sys.argv[1],sys.argv[2],int(sys.argv[3]);W,H=1080,1920;O='/home/claude/is/canavar/';BO=float(sys.argv[4]) if len(sys.argv)>4 else 1
W,H=int(W/BO),int(H/BO)
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;random.seed(5)
def mat(n,**k):
  m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF']
  for a,v in k.items():
    if 'Color' in a or a.endswith('Tint'):v=(*v,1) if len(v)==3 else v
    b.inputs[a.replace('_',' ')].default_value=v
  return m
def gur(m,s,r0,r1,bump=.1,bs=None,olc=(1,1,1),dist=.03):
  nt=m.node_tree;L=nt.links.new;b=nt.nodes['Principled BSDF'];tc=nt.nodes.new('ShaderNodeTexCoord');mp=nt.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=olc;n=nt.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=s;n.inputs['Detail'].default_value=7;r=nt.nodes.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position,e[1].position=.35,.7;e[0].color=(*r0,1);e[1].color=(*r1,1);L(tc.outputs['Object'],mp.inputs[0]);L(mp.outputs[0],n.inputs[0]);L(n.outputs[0],r.inputs[0]);L(r.outputs[0],b.inputs['Base Color']);n2=nt.nodes.new('ShaderNodeTexNoise');n2.inputs['Scale'].default_value=bs or s;L(mp.outputs[0],n2.inputs[0]);bu=nt.nodes.new('ShaderNodeBump');bu.inputs['Strength'].default_value=bump;bu.inputs['Distance'].default_value=dist;L(n2.outputs[0],bu.inputs['Height']);L(bu.outputs[0],b.inputs['Normal']);return m
def ekle(o,m,b=0):
  o.data.materials.append(m)
  if b:q=o.modifiers.new('b','BEVEL');q.width=b;q.segments=5;q.limit_method='ANGLE'
  o.data.shade_smooth();return o
def kutu(l,s,m,b=.03,rot=(0,0,0)):
  bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;o.scale=s;bpy.ops.object.transform_apply(scale=True);o.location=l;o.rotation_euler=rot;return ekle(o,m,b)
def sil(l,r,h,m,rot=(0,0,0),b=.02,r2=None):
  bpy.ops.mesh.primitive_cone_add(radius1=r,radius2=r if r2 is None else r2,depth=h,location=l,rotation=rot,vertices=72);return ekle(bpy.context.object,m,b)
def top(l,r,m,s=(1,1,1)):
  bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=l,segments=96,ring_count=64);o=bpy.context.object;o.scale=s;return ekle(o,m)
def boru(P,r,m,uc=None):
  c=bpy.data.curves.new('e','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=8;c.use_fill_caps=True;s=c.splines.new('NURBS');s.points.add(len(P)-1)
  for i,p in enumerate(P):s.points[i].co=(*p,1);s.points[i].radius=1 if uc is None else uc[i]
  s.use_endpoint_u=True;s.order_u=4;o=bpy.data.objects.new('e',c);c.materials.append(m);sc.collection.objects.link(o);return o
# --- canavar (merkez x=-1.35, yerde)
CX=-1.18;CN=[]
ku=mat('ku',Base_Color=(.24,.07,.42),Roughness=.75,Sheen_Weight=.7,Sheen_Tint=(.8,.5,1))
bpy.ops.mesh.primitive_ico_sphere_add(radius=1,subdivisions=5,location=(0,0,0));o=bpy.context.object;o.scale=(1.08,.92,1.12);o.location=(CX,-1.6,1.16);ekle(o,ku);bpy.context.view_layer.objects.active=o
bpy.ops.object.particle_system_add();ps=o.particle_systems[0].settings;ps.type='HAIR';ps.count=2600;ps.hair_length=.20;ps.hair_step=4;ps.child_type='INTERPOLATED';ps.rendered_child_count=22;ps.clump_factor=.55;ps.roughness_1=.02;ps.roughness_2=.05;ps.roughness_endpoint=.03;ps.root_radius=.9;ps.tip_radius=.15;ps.radius_scale=.012;ps.normal_factor=.012;ps.tangent_factor=.004;ps.object_align_factor=(0,0,-.012);CN.append(o)
for s in(-1,1):
  CN.append(top((CX+s*.42,-2.05,.16),.30,mat('ter%d'%s,Base_Color=(.90,.42,.50),Roughness=.8,Sheen_Weight=.6),(1,1.45,.62)))
  CN.append(boru([(CX+s*1.0,-1.75,1.25),(CX+s*1.30,-1.95,1.0),(CX+s*1.28,-2.15,.70)],.15,ku))
# takke
tk=mat('tk',Base_Color=(.12,.30,.62),Roughness=.8,Sheen_Weight=.5);be=mat('be',Base_Color=(.90,.87,.82),Roughness=.9,Sheen_Weight=.6)
CN.append(boru([(CX,-1.6,2.02),(CX+.05,-1.6,2.45),(CX+.34,-1.62,2.86),(CX+.85,-1.7,2.80),(CX+1.12,-1.75,2.42)],.62,tk,(1,.86,.55,.30,.14)));bpy.ops.mesh.primitive_torus_add(major_radius=.60,minor_radius=.14,location=(CX,-1.6,2.10));CN.append(ekle(bpy.context.object,be));CN.append(top((CX+1.14,-1.76,2.30),.20,be))
# --- yorgan kozası (yatağın sağında)
YX=1.15;YZ=2.62;YR=[]
yo=gur(mat('yo',Roughness=.85,Sheen_Weight=.5),1.6,(.82,.46,.30),(.93,.58,.40),.10,26);bpy.ops.mesh.primitive_uv_sphere_add(radius=1,segments=200,ring_count=140);o=bpy.context.object
for v in o.data.vertices:
  p=v.co.copy();n=noise.noise(p*1.5+Vector((3,1,0)));a=math.atan2(p.x,p.z);f=.035*math.sin(a*9+p.y*3+n*4);v.co=p*(1+.10*n+f*max(0,1-abs(p.y)))
  d=math.hypot((p.x)/.54,(p.z-.18)/.44)
  if p.y<0 and d<1:v.co.y=p.y+ (1-d*d)**.5*.95   # yüz oyuğu
  elif p.y<0 and d<1.35:v.co+=p*.10*(1-abs(d-1.15)/.2 if abs(d-1.15)<.2 else 0)
o.scale=(1.12,1.0,1.06);o.location=(YX,-.55,YZ+.62);YR.append(ekle(o,yo));YR.append(top((YX,-.78,YZ+.80),.66,mat('ic',Base_Color=(.80,.46,.34),Roughness=.55,Subsurface_Weight=.25,Subsurface_Scale=.1),(1,.72,.86)));sa_=mat('sac',Base_Color=(.075,.030,.016),Roughness=.45,Coat_Weight=.3);[YR.append(boru([(YX-.08+k*.04,-1.06,YZ+1.27),(YX+(-.34+k*.16),-1.22,YZ+1.30),(YX+(-.62+k*.24),-1.24,YZ+(1.02+.05*abs(k-2)))],.095,sa_,(1,1,.25))) for k in range(5)]
for s in(-1,1):YR.append(top((YX+s*.40,-1.62,YZ+.08),.13,mat('el%d'%s,Base_Color=(.86,.55,.42),Roughness=.6,Subsurface_Weight=.3,Subsurface_Scale=.1),(1.1,.8,1)))
TF=kutu((YX,-1.62,YZ+.22),(.92,.07,.52),mat('tf',Base_Color=(.02,.02,.025),Roughness=.25),.04,(math.radians(-12),0,0));YR.append(TF)
# --- oda
ph=gur(mat('ph',Roughness=.45,Coat_Weight=.2),1.2,(.16,.075,.035),(.27,.135,.065),.10,8,(4,.5,1));kutu((0,2,-.1),(20,16,.2),ph,0)
for i in range(-9,10):kutu((i*.95,2,.002),(.018,16,.006),mat('dz%d'%i,Base_Color=(.03,.015,.01),Roughness=.9),0)
dv=gur(mat('dv',Roughness=.92),2,(.15,.19,.33),(.18,.225,.38),.10,40);kutu((0,3.6,5),(20,.2,12),dv,0);kutu((0,3.46,.22),(20,.08,.42),mat('sp',Base_Color=(.62,.62,.66),Roughness=.5),.02)
ah=gur(mat('ah',Roughness=.4,Coat_Weight=.3),1,(.28,.14,.065),(.42,.22,.11),.08,7,(.5,3,1))
# yatak: uzun kenarı bize dönük
kutu((.35,.9,1.18),(6.6,3.0,.34),ah,.06);[sil((x,y,.5),.13,1.0,ah,r2=.17) for x in(-2.7,3.4) for y in(-.4,2.2)]
kutu((-3.02,.9,2.1),(.22,3.1,2.5),ah,.12);kutu((.40,.9,1.72),(6.4,2.9,.78),mat('dos',Base_Color=(.80,.78,.76),Roughness=.85),.20)
bpy.ops.mesh.primitive_grid_add(x_subdivisions=220,y_subdivisions=160,size=1);o=bpy.context.object;c_=mat('car',Base_Color=(.10,.16,.36),Roughness=.9,Sheen_Weight=.5)
for v in o.data.vertices:
  x=v.co.x*5.6+.75;u=v.co.y+.5;s=u*4.4;y,z=(-.62,2.16-(1.05-s)) if s<1.05 else (-.62+(s-1.05),2.16);n=noise.noise(Vector((x*.9,s*.8,1)))
  if s<1.05:y-=.10*math.sin(x*3.1+n*2)*(1-s/1.05)+.06;z+=.08*math.sin(x*1.3)*(1-s/1.05)
  v.co=(x,y+.03*n,z+.05*n)
ekle(o,c_).modifiers.new('s','SOLIDIFY').thickness=.05
for x,r in((-2.1,.15),):kutu((x,.9,2.42),(1.2,2.0,.5),mat('ys',Base_Color=(.86,.84,.82),Roughness=.9),.24,(0,-.22,r))
# komodin + saat
kutu((-3.75,-.1,.80),(1.15,1.1,1.6),ah,.05);kutu((-3.75,-.68,1.05),(.95,.05,.55),mat('ck',Base_Color=(.36,.18,.085),Roughness=.4),.03)
kutu((3.05,3.40,5.6),(1.9,.10,2.5),mat('tb',Base_Color=(.10,.09,.10),Roughness=.6),.04);kutu((3.05,3.36,5.6),(1.7,.10,2.3),mat('tb2',Base_Color=(.60,.42,.36),Roughness=.8),.0)
# duvar saati yeri: dijital
kutu((-.75,3.38,5.95),(2.7,.20,1.05),mat('ds',Base_Color=(.018,.018,.024),Roughness=.25,Coat_Weight=.5),.08)
def alan(loc,h,en,c,s,sy=None,yay=None):
  l=bpy.data.lights.new('l','AREA');l.energy=en;l.color=c;l.size=s
  if sy:l.shape='RECTANGLE';l.size_y=sy
  if yay:l.spread=math.radians(yay)
  o=bpy.data.objects.new('l',l);o.location=loc;o.rotation_euler=(Vector(h)-Vector(loc)).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(o);return o
wd=bpy.data.worlds.new('w');sc.world=wd;wd.use_nodes=True;bg=wd.node_tree.nodes['Background'].inputs[0]
if ISIK=='ay':
  bg.default_value=(.010,.014,.032,1);l=bpy.data.lights.new('g','SUN');l.energy=1.5;l.color=(.50,.66,1);l.angle=.03;o=bpy.data.objects.new('g',l);d=Vector((-.62,.75,-.62));o.rotation_euler=(-d).to_track_quat('Z','Y').to_euler();sc.collection.objects.link(o);dd=d.normalized();q=dd.to_track_quat('Z','Y');mer=-dd*14+Vector((-.4,1.4,2.6));m=mat('pm',Base_Color=(0,0,0))
  def p(x,y,w,h):o=kutu((0,0,0),(w,h,.05),m,0);o.location=mer+q@Vector((x,y,0));o.rotation_euler=q.to_euler();o.visible_camera=o.visible_glossy=o.visible_diffuse=False
  p(-12.6,0,20,40);p(12.6,0,20,40);p(0,13.0,40,20);p(0,-13.0,40,20);p(0,0,.25,12);p(0,.5,12,.22)
  alan((7,-7,6),(0,0,1.6),330,(.42,.56,1),4)
if ISIK=='tel':
  bg.default_value=(.001,.001,.002,1);alan((YX,-1.52,YZ+.34),(YX,-.2,YZ+.75),34,(.62,.80,1),.8,.45).visible_glossy=False;alan((YX-.2,-1.9,YZ+.75),(YX-2.2,-1.6,1.2),16,(.60,.78,1),.5).visible_glossy=False
if ISIK=='sabah':
  bg.default_value=(.06,.06,.07,1);alan((8,-5,7),(0,.6,1.8),1300,(1,.74,.50),3);alan((-6,-7,5),(0,0,1.5),260,(.75,.85,1),4)
KH={'canavar':CN,'yorgan':YR}
if KAT=='arka':
  for o in CN+YR:o.visible_camera=False
  for o in CN:o.hide_render=True
else:
  for o in sc.objects:
    if o.type in('MESH','CURVE') and o not in KH[KAT]:o.visible_camera=False
  sc.render.film_transparent=True
c=bpy.data.cameras.new('c');c.sensor_fit='HORIZONTAL';c.angle=2*math.atan(2.95/12.4);co=bpy.data.objects.new('c',c);co.location=(-.35,-12.6,2.5);co.rotation_euler=(Vector((-.15,0,2.72))-co.location).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(co);sc.camera=co;c.dof.use_dof=True;c.dof.focus_distance=11.4;c.dof.aperture_fstop=.45
sc.render.engine='CYCLES';sc.cycles.samples=S;sc.cycles.use_denoising=True;sc.cycles.max_bounces=5;sc.cycles.use_adaptive_sampling=True;sc.cycles.adaptive_threshold=.035;sc.cycles.sample_clamp_indirect=4;sc.render.resolution_x=W;sc.render.resolution_y=H;sc.render.image_settings.file_format='OPEN_EXR';sc.render.image_settings.color_mode='RGBA';sc.render.image_settings.color_depth='16';sc.view_settings.view_transform='Standard';sc.render.filepath=O+f'{KAT}_{ISIK}.exr';bpy.ops.render.render(write_still=True)
