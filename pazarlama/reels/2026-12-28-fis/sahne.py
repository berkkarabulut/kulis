import bpy,bmesh,math,random,sys
from mathutils import Vector,noise,Matrix
MOD,W,H,S,OUT=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),sys.argv[5]   # MOD: A0 A1 B ; UV için sonuna u
uvm=MOD.endswith('u');MOD=MOD.rstrip('u')
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;random.seed(11)
def mat(n,**k):
  m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF']
  for a,v in k.items():b.inputs[a.replace('_',' ')].default_value=v
  return m
def tex(m,f,em=0):
  t=m.node_tree.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(f);b=m.node_tree.nodes['Principled BSDF'];m.node_tree.links.new(t.outputs['Color'],b.inputs['Emission Color' if em else 'Base Color'])
  if em:b.inputs['Emission Strength'].default_value=em
KW=2.2
if uvm:
  kag=bpy.data.materials.new('uv');kag.use_nodes=True;n=kag.node_tree;n.nodes.clear();o=n.nodes.new('ShaderNodeOutputMaterial');e=n.nodes.new('ShaderNodeEmission');u=n.nodes.new('ShaderNodeUVMap');u.uv_map='UVMap';s=n.nodes.new('ShaderNodeSeparateXYZ');c=n.nodes.new('ShaderNodeCombineXYZ');c.inputs[2].default_value=1
  n.links.new(u.outputs[0],s.inputs[0]);n.links.new(s.outputs[0],c.inputs[0]);n.links.new(s.outputs[1],c.inputs[1]);n.links.new(c.outputs[0],e.inputs[0]);n.links.new(e.outputs[0],o.inputs[0])
else:
  kag=mat('kagit',Base_Color=(.86,.84,.80,1),Roughness=.55,Specular_IOR_Level=.3);nt=kag.node_tree;b=nt.nodes['Principled BSDF'];tr=nt.nodes.new('ShaderNodeBsdfTranslucent');tr.inputs[0].default_value=(.9,.80,.68,1);mx=nt.nodes.new('ShaderNodeMixShader');mx.inputs[0].default_value=.22;ou=nt.nodes['Material Output'];nt.links.new(b.outputs[0],mx.inputs[1]);nt.links.new(tr.outputs[0],mx.inputs[2]);nt.links.new(mx.outputs[0],ou.inputs[0])
def serit(P,X,s0,M=None,gen=KW,NW=6):
  # P: (y,z) noktaları, X: her noktada x merkezi
  vs=[];S_=[s0]
  for i in range(1,len(P)):S_.append(S_[-1]+math.dist(P[i],P[i-1]))
  for i,(y,z) in enumerate(P):
    for k in range(NW+1):
      u=k/NW;vs.append((X[i]+(u-.5)*gen,y+.018*math.sin(u*math.pi)*math.sin(i*.05),z))
  fs=[(i*(NW+1)+k,i*(NW+1)+k+1,(i+1)*(NW+1)+k+1,(i+1)*(NW+1)+k) for i in range(len(P)-1) for k in range(NW)]
  me=bpy.data.meshes.new('s');me.from_pydata(vs,[],fs);me.shade_smooth();uv=me.uv_layers.new(name='UVMap')
  for l in me.loops:i,k=divmod(l.vertex_index,NW+1);uv.data[l.index].uv=(k/NW,S_[i])
  me.materials.append(kag);o=bpy.data.objects.new('s',me);sc.collection.objects.link(o)
  if M:o.matrix_world=M
  return S_[-1]
# ana şerit: yarıktan yukarı, tepede arkaya kıvrılıp düşüyor
P=[(-.30-.05*math.sin(i/60*math.pi),-.05+2.10*i/60) for i in range(61)];r=.62
for i in range(1,41):a=math.pi*1.08*i/40;P.append((-.30+r-r*math.cos(a),2.05+r*math.sin(a)))
y,z=P[-1]
for i in range(1,50):P.append((y+.5*math.sin(i/49*2.2),z-i/49*4.2))
if MOD!='A0':serit(P,[0]*len(P),0)
# bukleler
if MOD=='B':
  def bukle(M,n,a,b,adim,s0,yon=1):
    Q=[];X=[];N=int(n*44)
    for i in range(N):
      t=i/44*2*math.pi;k=1+.28*noise.noise(Vector((i*.012,s0,0)));zz=b*k*(1-math.cos(t));Q.append((a*k*math.sin(t)*yon+.10*i/44,zz*(1+.35*noise.noise(Vector((i*.02,s0+4,1))))+.02));X.append(adim*i/44+.12*noise.noise(Vector((i*.01,s0+9,2))))
    serit(Q,X,s0,M)
  s=20
  for k in range(92):
    ta=random.random()
    if k<44:   # tezgâhın üstü, yazıcının iki yanı ve önü
      x=random.choice([-1,1])*random.uniform(2.2,7.2);yy=random.uniform(-3.4,2.6);z0=-2.4
    elif k<66: # ikinci kat yığın
      x=random.choice([-1,1])*random.uniform(3.2,7.0);yy=random.uniform(-1.5,3.0);z0=random.uniform(-1.6,1.0)-.1*abs(abs(x)-5)
    else:      # tezgâhın önünden aşağı, zemine
      x=random.uniform(-7,7);yy=random.uniform(-6.6,-4.4);z0=random.uniform(-8.6,-5.2)
    M=Matrix.Translation((x,yy,z0))@Matrix.Rotation(random.uniform(0,6.28),4,'Z')@Matrix.Rotation(random.uniform(-.25,.25),4,'Y');n=random.uniform(1.6,4.2)
    bukle(M,n,random.uniform(.55,1.15),random.uniform(.32,.62),random.uniform(.15,.5),s,random.choice([-1,1]));s+=17.3
  # tavandan sarkan / tezgâhtan dökülen şeritler
  for k in range(9):
    x=[-5.6,-3.9,4.0,5.7,-6.8,6.6,-2.6,2.7,.1][k];y0=-3.9-.12*(k%3);Q=[(y0+.9,-2.36)]
    for i in range(1,26):a=i/25*math.pi/2;Q.append((y0+.45-.45*math.sin(a),-2.81+.45*math.cos(a)))
    for i in range(1,90):t=i/89;Q.append((y0+.16*math.sin(t*9+k)*t,-2.81-t*6.2))
    serit(Q,[x+.25*math.sin(i*.03+k) for i in range(len(Q))],s);s+=23
def kutu(l,s,m,b=.06,rot=None):
  bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;o.scale=s;bpy.ops.object.transform_apply(scale=True);o.data.materials.append(m);q=o.modifiers.new('b','BEVEL');q.width=b;q.segments=5;o.location=l
  if rot:o.rotation_euler=rot
  o.data.shade_smooth();return o
kara=mat('kara',Base_Color=(.018,.016,.020,1),Roughness=.38,Coat_Weight=.25);gri=mat('gri',Base_Color=(.05,.045,.052,1),Roughness=.5);tez=mat('tezgah',Base_Color=(.16,.05,.035,1),Roughness=.32,Coat_Weight=.4)
if uvm:
  siyah=bpy.data.materials.new('s');siyah.use_nodes=True;siyah.node_tree.nodes.clear();a=siyah.node_tree;o=a.nodes.new('ShaderNodeOutputMaterial');e=a.nodes.new('ShaderNodeEmission');e.inputs[0].default_value=(0,0,0,1);a.links.new(e.outputs[0],o.inputs[0]);kara=gri=tez=siyah
kutu((0,.95,-1.28),(3.7,2.9,2.24),kara,.16);kutu((0,-.02,-.16),(2.75,.38,.36),gri,.06);kutu((0,-.50,-.22),(2.6,.34,.36),gri,.08)   # gövde, yarığın arkası ve önü
kutu((0,2,-2.9),(40,11.2,1.0),tez,.08);kutu((0,3.2,-7.5),(40,8,8.4),gri,.05)
if not uvm:
  l=mat('lcd',Base_Color=(0,0,0,1),Roughness=.12);tex(l,'/home/claude/is/fis/lcd.png',2.6);bpy.ops.mesh.primitive_plane_add(size=1,location=(-.35,-.512,-1.05),rotation=(math.pi/2,0,0));o=bpy.context.object;o.scale=(1.9,.464,1);o.data.materials.append(l)
  le=mat('led',Emission_Color=(.35,1,.55,1),Emission_Strength=9);bpy.ops.mesh.primitive_uv_sphere_add(radius=.055,location=(1.25,-.50,-1.05));bpy.context.object.data.materials.append(le)
  duv=mat('duvar',Base_Color=(.07,.022,.03,1),Roughness=.9);bpy.ops.mesh.primitive_plane_add(size=90,location=(0,17,0),rotation=(math.pi/2,0,0));bpy.context.object.data.materials.append(duv)
  zem=mat('zemin',Base_Color=(.06,.03,.03,1),Roughness=.4);bpy.ops.mesh.primitive_plane_add(size=90,location=(0,0,-9));bpy.context.object.data.materials.append(zem)
  R=[(1,.46,.10),(1,.25,.06),(1,.60,.24),(1,.14,.07)]
  L=[mat('b%d'%i,Base_Color=(0,0,0,1),Emission_Color=(*c,1),Emission_Strength=9) for i,c in enumerate(R)]
  for sr in range(6):
    for i in range(30):
      t=i/29;x=-15+30*t;zz=9.2-sr*2.4-1.5*math.sin(t*math.pi*2.5+sr*1.7)**2;bpy.ops.mesh.primitive_uv_sphere_add(radius=.075,segments=10,ring_count=6,location=(x+random.uniform(-.2,.2),12.5+sr*.5,zz));bpy.context.object.data.materials.append(random.choice(L))
  def isik(loc,h,en,c,s):
    l=bpy.data.lights.new('l','AREA');l.energy=en;l.color=c;l.size=s;o=bpy.data.objects.new('l',l);o.location=loc;o.rotation_euler=(Vector(h)-Vector(loc)).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(o)
  isik((-5.5,-8,6.5),(0,0,.4),900,(1,.86,.70),2.6);isik((7,-4,3),(0,0,0),330,(1,.50,.34),3);isik((0,7,6),(0,-1,0),700,(1,.60,.35),4);isik((-8,-9,-3),(0,-3,-5),260,(.85,.6,.8),5)
  wd=bpy.data.worlds.new('w');sc.world=wd;wd.use_nodes=True;wd.node_tree.nodes['Background'].inputs[0].default_value=(.03,.016,.022,1)
c=bpy.data.cameras.new('c');c.sensor_fit='HORIZONTAL';c.sensor_width=36;co=bpy.data.objects.new('c',c);co.location=(.05,-15,2.0);co.rotation_euler=(Vector((.05,-.3,.44))-co.location).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(co);sc.camera=co
d=(Vector((.05,-.3,.44))-co.location).length;FA=36*d/3.0;c.lens=FA if MOD[0]=='A' else FA/3.4
if not uvm:c.dof.use_dof=True;c.dof.focus_distance=d;c.dof.aperture_fstop=.9 if MOD[0]=='A' else .26
sc.render.engine='CYCLES';sc.cycles.max_bounces=5;sc.render.resolution_x=W;sc.render.resolution_y=H;sc.render.filepath=OUT
if uvm:
  sc.cycles.samples=1;sc.cycles.pixel_filter_type='BOX';sc.cycles.filter_width=.01;sc.cycles.use_denoising=False;sc.view_settings.view_transform='Raw';sc.render.image_settings.file_format='OPEN_EXR';sc.render.image_settings.color_depth='32'
else:
  sc.cycles.samples=S;sc.cycles.use_denoising=True;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=.5;sc.render.image_settings.file_format='PNG'
bpy.ops.render.render(write_still=True)
