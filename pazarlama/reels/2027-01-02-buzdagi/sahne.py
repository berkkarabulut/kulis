"""python3 sahne.py buz|tekne|balik|deniz S [kare...]"""
import bpy,math,random,sys
from mathutils import Vector,noise
K,S=sys.argv[1],int(sys.argv[2]);O='/home/claude/is/buz/'
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;random.seed(6)
def mat(n,**k):
  m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF']
  for a,v in k.items():
    if 'Color' in a and len(v)==3:v=(*v,1)
    b.inputs[a.replace('_',' ')].default_value=v
  return m
def ekle(o,m,b=0):
  o.data.materials.append(m)
  if b:q=o.modifiers.new('b','BEVEL');q.width=b;q.segments=5;q.limit_method='ANGLE'
  o.data.shade_smooth();return o
def kutu(l,s,m,b=.03,rot=(0,0,0)):
  bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;o.scale=s;bpy.ops.object.transform_apply(scale=True);o.location=l;o.rotation_euler=rot;return ekle(o,m,b)
def sil(l,r,h,m,rot=(0,0,0),b=.02,r2=None):
  bpy.ops.mesh.primitive_cone_add(radius1=r,radius2=r if r2 is None else r2,depth=h,location=l,rotation=rot,vertices=72);return ekle(bpy.context.object,m,b)
def halka(l,R,r,m,rot=(0,0,0)):
  bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,location=l,rotation=rot,major_segments=96,minor_segments=24);return ekle(bpy.context.object,m)
def top(l,r,m,s=(1,1,1),rot=(0,0,0)):
  bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=l,segments=72,ring_count=48);o=bpy.context.object;o.scale=s;o.rotation_euler=rot;return ekle(o,m)
def alan(loc,h,en,c,s):
  l=bpy.data.lights.new('l','AREA');l.energy=en;l.color=c;l.size=s;o=bpy.data.objects.new('l',l);o.location=loc;o.rotation_euler=(Vector(h)-Vector(loc)).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(o)
def gunes(d,en,c,a=.03):
  l=bpy.data.lights.new('g','SUN');l.energy=en;l.color=c;l.angle=a;o=bpy.data.objects.new('g',l);o.rotation_euler=(-Vector(d)).to_track_quat('Z','Y').to_euler();sc.collection.objects.link(o)
wd=bpy.data.worlds.new('w');sc.world=wd;wd.use_nodes=True;bg=wd.node_tree.nodes['Background'];bg.inputs[0].default_value=(.30,.50,.78,1);bg.inputs[1].default_value=.75
def ortho(gen,w,h,cz,yuk=0):
  c=bpy.data.cameras.new('c');c.type='ORTHO';c.sensor_fit='HORIZONTAL';c.ortho_scale=gen;o=bpy.data.objects.new('c',c);e=math.radians(yuk);o.location=(0,-40*math.cos(e),cz+40*math.sin(e));o.rotation_euler=(math.pi/2-e,0,0);sc.collection.objects.link(o);sc.camera=o;sc.render.resolution_x=w;sc.render.resolution_y=h
sc.render.engine='CYCLES';sc.cycles.samples=S;sc.cycles.use_denoising=True;sc.cycles.max_bounces=6;sc.cycles.use_adaptive_sampling=True;sc.cycles.adaptive_threshold=.03;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=.35;sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGBA';sc.render.film_transparent=True
if K=='buz':
  # z=0 su çizgisi. yukarı 2.5, aşağı -14
  def yar(z):
    if z>0:return max(0,1.42*(1-(z/2.55)**1.7))**.9
    P=[(0,1.42),(-1.2,2.3),(-3,3.0),(-5,3.6),(-7.5,4.6),(-10,4.7),(-12,3.7),(-13.6,1.9),(-14.6,.2)]
    for (a,u),(b,v) in zip(P,P[1:]):
      if z>=b:k=(a-z)/(a-b);k=k*k*(3-2*k);return u+(v-u)*k
    return .1
  nz,nu=300,220;V=[];F=[]
  for j in range(nz+1):
    z=2.5-17.1*(j/nz)
    for i in range(nu):
      a=2*math.pi*i/nu;r=yar(z);d=Vector((math.sin(a),-math.cos(a),0));p=d*r;p.z=z
      # köşeli buz: Voronoi hücresine doğru çek
      q=Vector((p.x*.62,p.y*.62,p.z*.55));dist,pts=noise.voronoi(q);f=(dist[1]-dist[0]);n=.55*(pts[0]-q).length
      s=1+ (.16 if z<0 else .10)*(noise.noise(q*1.1)*1.4+(.5-min(1,f*1.6))*.55)
      yf=1.0
      if d.y<-.35 and (abs(p.x)<1.2 and .1<z<1.9):s=s*.35+.65   # yüzün yeri düz
      if d.y<-.3 and abs(p.x)<3.0 and -10.6<z<-6.4:s=s*.45+.55
      V.append((p.x*s,p.y*s*.8,z+.10*noise.noise(q*2.0)))
  for j in range(nz):
    for i in range(nu):F.append((j*nu+i,(j+1)*nu+i,(j+1)*nu+(i+1)%nu,j*nu+(i+1)%nu))
  F.append(tuple(range(nu)));me=bpy.data.meshes.new('b');me.from_pydata(V,[],F);o=bpy.data.objects.new('b',me);sc.collection.objects.link(o)
  dc=o.modifiers.new('d','DECIMATE');dc.ratio=.055
  m=mat('buz',Base_Color=(.62,.84,.96),Roughness=.30,Subsurface_Weight=.55,Subsurface_Radius=(.25,.55,.9),Subsurface_Scale=.45,Coat_Weight=.35,Coat_Roughness=.12);nt=m.node_tree;b=nt.nodes['Principled BSDF'];L=nt.links.new
  tc=nt.nodes.new('ShaderNodeTexCoord');n2=nt.nodes.new('ShaderNodeTexNoise');n2.inputs['Scale'].default_value=2.6;n2.inputs['Detail'].default_value=9;bu=nt.nodes.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.32;bu.inputs['Distance'].default_value=.10;L(tc.outputs['Object'],n2.inputs[0]);L(n2.outputs[0],bu.inputs['Height']);L(bu.outputs[0],b.inputs['Normal'])
  # üstü kar: yukarı bakan yüzler beyaz
  ge=nt.nodes.new('ShaderNodeNewGeometry');sx=nt.nodes.new('ShaderNodeSeparateXYZ');r=nt.nodes.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.15;r.color_ramp.elements[0].color=(.40,.72,.90,1);r.color_ramp.elements[1].position=.62;r.color_ramp.elements[1].color=(.93,.97,1,1);L(ge.outputs['Normal'],sx.inputs[0]);L(sx.outputs[2],r.inputs[0]);L(r.outputs[0],b.inputs['Base Color'])
  me.materials.append(m);gunes((.75,.75,-.62),3.6,(1,.90,.74));alan((8,-14,2),(0,0,-6),900,(.55,.75,1),8)
  ortho(11.4,1900,2900,2.75-2900/1900*11.4/2);sc.render.filepath=O+'buz.png'
if K=='tekne':
  ki=mat('ki',Base_Color=(.86,.075,.045),Roughness=.25,Coat_Weight=.6);be=mat('be',Base_Color=(.90,.86,.78),Roughness=.35,Coat_Weight=.3);sa=mat('sa',Base_Color=(1,.55,.06),Roughness=.3,Coat_Weight=.5);la=mat('la',Base_Color=(.035,.06,.13),Roughness=.3);ah=mat('ah',Base_Color=(.42,.21,.09),Roughness=.5)
  bos=bpy.data.objects.new('T',None);sc.collection.objects.link(bos);A=[]
  # gövde: tombul tekne, x boyunca; kesitler
  nx,nu=60,40;V=[];F=[]
  for i in range(nx+1):
    t=i/nx*2-1;x=1.75*t;g=(1-abs(t)**3.0)**.55*.86;yk=.62+.34*max(0,abs(t)-.25)**1.7;alt=-.80*(1-abs(t)**4)**.5
    for j in range(nu+1):
      a=math.pi*j/nu;V.append((x*(1+.06*math.sin(a)*-1+.0),-g*math.cos(a),yk+(alt-yk)*math.sin(a)**.75))
  for i in range(nx):
    for j in range(nu):F.append((i*(nu+1)+j,i*(nu+1)+j+1,(i+1)*(nu+1)+j+1,(i+1)*(nu+1)+j))
  me=bpy.data.meshes.new('h');me.from_pydata(V,[],F);o=bpy.data.objects.new('h',me);sc.collection.objects.link(o);me.materials.append(ki);me.shade_smooth();q=o.modifiers.new('s','SOLIDIFY');q.thickness=.09;A.append(o)
  for sgn in(-1,1):# küpeşte
    c=bpy.data.curves.new('e','CURVE');c.dimensions='3D';c.bevel_depth=.075;c.bevel_resolution=6;s=c.splines.new('POLY');s.points.add(nx)
    for i in range(nx+1):v=V[i*(nu+1)+(0 if sgn<0 else nu)];s.points[i].co=(v[0],v[1],v[2]+.02,1)
    e=bpy.data.objects.new('e',c);c.materials.append(be);sc.collection.objects.link(e);A.append(e)
  A.append(kutu((0,0,.50),(2.7,1.25,.08),ah,.02))
  A.append(kutu((.10,0,1.05),(1.25,.98,1.05),be,.16));A.append(kutu((.10,0,1.64),(1.52,1.22,.16),ki,.07))
  for x in(-.22,.42):A.append(sil((x,-.50,1.16),.19,.05,mat('cam%d'%int(x*9),Base_Color=(.10,.32,.45),Roughness=.08,Coat_Weight=1),(math.pi/2,0,0),.01));A.append(halka((x,-.52,1.16),.20,.035,sa,(math.pi/2,0,0)))
  A.append(sil((.45,.1,2.05),.20,.75,sa,b=.03));A.append(sil((.45,.1,2.30),.215,.16,la,b=.02))
  A.append(sil((-1.35,0,1.35),.035,1.6,ah));f=kutu((-1.08,0,2.0),(.52,.03,.32),mat('by',Base_Color=(1,.40,.28),Roughness=.7),.01);A.append(f)
  A.append(halka((1.20,-.60,.66),.20,.075,mat('sim',Base_Color=(.95,.92,.86),Roughness=.5),(math.pi/2-.2,0,.35)))
  for o in A:o.parent=bos
  bos.rotation_euler=(0,0,math.radians(-14));gunes((.75,.75,-.62),3.8,(1,.90,.74));alan((-5,-8,2),(0,0,.5),260,(.7,.85,1),4);alan((0,-3,-5),(0,0,0),120,(.35,.65,.9),4)
  ortho(4.4,900,800,.85,8);sc.render.filepath=O+'tekne.png'
if K=='balik':
  tu=mat('tu',Base_Color=(1,.22,.012),Roughness=.3,Coat_Weight=.5,Subsurface_Weight=.15,Subsurface_Scale=.1);yz=mat('yz',Base_Color=(1,.45,.04),Roughness=.4,Coat_Weight=.3);be=mat('be',Base_Color=(.95,.92,.86),Roughness=.35)
  top((0,0,0),1,tu,(1.05,.62,.92))
  def yuzgec(P,m,k=.07):
    c=bpy.data.curves.new('y','CURVE');c.dimensions='2D';c.fill_mode='BOTH';c.extrude=k/2;c.bevel_depth=.035;s=c.splines.new('BEZIER');s.bezier_points.add(len(P)-1)
    for i,p in enumerate(P):b=s.bezier_points[i];b.co=(*p,0);b.handle_left_type=b.handle_right_type='AUTO'
    s.use_cyclic_u=True;o=bpy.data.objects.new('y',c);o.rotation_euler=(math.pi/2,0,0);c.materials.append(m);sc.collection.objects.link(o);return o
  yuzgec([(-.85,0),(-1.35,.62),(-1.85,.80),(-1.62,.10),(-1.85,-.66),(-1.35,-.52)],yz);yuzgec([(.35,.78),(.05,1.32),(-.45,1.22),(-.55,.68)],yz);yuzgec([(.05,-.78),(-.2,-1.15),(-.5,-1.02),(-.35,-.72)],yz)
  o=yuzgec([(-.05,.05),(-.48,.24),(-.62,-.08),(-.42,-.34)],yz);o.location=(0,-.66,-.18)
  gunes((.5,.8,-.9),3.0,(.85,.95,1));alan((3,-6,3),(0,0,0),260,(1,.9,.8),3);ortho(4.0,700,560,.05);sc.render.filepath=O+'balik.png'
if K=='deniz':
  sc.render.film_transparent=False;nt=wd.node_tree;tc=nt.nodes.new('ShaderNodeTexCoord');sx=nt.nodes.new('ShaderNodeSeparateXYZ');r=nt.nodes.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=.0;e[0].color=(.93,.76,.60,1);e[1].position=.55;e[1].color=(.10,.28,.62,1);x=e.new(.10);x.color=(.62,.72,.84,1);nt.links.new(tc.outputs['Generated'],sx.inputs[0]);nt.links.new(sx.outputs[2],r.inputs[0]);nt.links.new(r.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=1.0
  bpy.ops.mesh.primitive_plane_add(size=1);o=bpy.context.object;q=o.modifiers.new('o','OCEAN');q.geometry_mode='GENERATE';q.repeat_x=5;q.repeat_y=7;q.resolution=13;q.viewport_resolution=13;q.spatial_size=22;q.size=1;q.wave_scale=.42;q.choppiness=1.1;q.wind_velocity=5.5;q.wave_scale_min=.02;q.random_seed=3;o.location=(-44,-10,0)
  su=mat('su',Base_Color=(.008,.10,.17),Roughness=.07,Specular_IOR_Level=.6,Emission_Color=(.01,.16,.22,1),Emission_Strength=.10);o.data.materials.append(su)
  gunes((.75,.75,-.62),3.0,(1,.86,.66));c=bpy.data.cameras.new('c');c.sensor_fit='HORIZONTAL';c.angle=math.radians(30);co=bpy.data.objects.new('c',c);co.location=(0,-10.5,2.3);co.rotation_euler=(math.radians(90-1.2),0,0);sc.collection.objects.link(co);sc.camera=co;sc.render.resolution_x=1080;sc.render.resolution_y=1920;c.shift_y=0
  sc.render.use_border=True;sc.render.use_crop_to_border=True;sc.render.border_min_x=0;sc.render.border_max_x=1;sc.render.border_min_y=0;sc.render.border_max_y=.53;sc.render.use_persistent_data=True
  for f in sys.argv[3].split(','):q.time=1+int(f)/12*.9;sc.render.filepath=O+f'd{int(f):03d}.png';bpy.ops.render.render(write_still=True)
  sys.exit()
bpy.ops.render.render(write_still=True)
