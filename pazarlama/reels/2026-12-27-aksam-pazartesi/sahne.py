# kullanım: sahne.py arka <adlar>|balon <i0> <i1>|blok
import bpy,sys,math,numpy as np,random,os
from mathutils import Vector
from isikplan import *
MOD=sys.argv[1]
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;random.seed(3)
def mat(n,**k):
  m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF']
  for a,v in k.items():b.inputs[a.replace('_',' ')].default_value=v
  return m
def dug(m,t,**k):
  n=m.node_tree.nodes.new(t)
  for a,v in k.items():n.inputs[a].default_value=v
  return n
def koor(m,s=(1,1,1),tip='Object'):
  a=dug(m,'ShaderNodeTexCoord');p=dug(m,'ShaderNodeMapping');p.inputs['Scale'].default_value=s;m.node_tree.links.new(a.outputs[tip],p.inputs[0]);return p.outputs[0]
def rampa(m,src,E):
  r=dug(m,'ShaderNodeValToRGB');e=r.color_ramp.elements
  while len(e)<len(E):e.new(.5)
  for x,(p,c) in zip(e,E):x.position=p;x.color=(*c,1)
  m.node_tree.links.new(src,r.inputs[0]);return r.outputs[0]
def bagla(m,o,i):m.node_tree.links.new(o,m.node_tree.nodes['Principled BSDF'].inputs[i])
def tumsek(m,src,g,d):b=dug(m,'ShaderNodeBump',Strength=g,Distance=d);m.node_tree.links.new(src,b.inputs['Height']);bagla(m,b.outputs[0],'Normal')
def kutu(loc,sz,m,bv=.0):
  bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.scale=sz;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(m)
  if bv:q=o.modifiers.new('b','BEVEL');q.width=bv;q.segments=3
  return o
# oda
DY=.95
dm=mat('duvar',Roughness=.93,Specular_IOR_Level=.15);t=koor(dm);n=dug(dm,'ShaderNodeTexNoise',Scale=1.1,Detail=7);dm.node_tree.links.new(t,n.inputs[0]);bagla(dm,rampa(dm,n.outputs[0],[(.3,(.105,.170,.185)),(.7,(.135,.212,.226))]),'Base Color');n2=dug(dm,'ShaderNodeTexNoise',Scale=38,Detail=6);dm.node_tree.links.new(t,n2.inputs[0]);tumsek(dm,n2.outputs[0],.16,.02)
bpy.ops.mesh.primitive_plane_add(size=1,location=(0,DY,6),rotation=(math.pi/2,0,0));w=bpy.context.object;w.scale=(16,16,1);w.data.materials.append(dm)
sm=mat('supurgelik',Base_Color=(.50,.55,.52,1),Roughness=.45);ODA=[w,kutu((0,DY-.03,.13),(16,.06,.26),sm,.012)]
fm=mat('parke',Roughness=.34,Coat_Weight=.25,Coat_Roughness=.18);t=koor(fm,(1,1,1));br=dug(fm,'ShaderNodeTexBrick',Scale=1);br.offset=.37;br.inputs['Brick Width'].default_value=2.3;br.inputs['Row Height'].default_value=.34;br.inputs['Mortar Size'].default_value=.006;br.inputs['Color1'].default_value=(.36,.19,.09,1);br.inputs['Color2'].default_value=(.27,.135,.062,1);br.inputs['Mortar'].default_value=(.05,.022,.01,1);fm.node_tree.links.new(t,br.inputs[0]);t2=koor(fm,(.55,7,1));n=dug(fm,'ShaderNodeTexNoise',Scale=2.6,Detail=9,Distortion=.8);fm.node_tree.links.new(t2,n.inputs[0]);mx=dug(fm,'ShaderNodeMixRGB');mx.blend_type='MULTIPLY';mx.inputs[0].default_value=.75;fm.node_tree.links.new(br.outputs[0],mx.inputs[1]);fm.node_tree.links.new(rampa(fm,n.outputs[0],[(.3,(.55,.5,.45)),(.7,(1.15,1.1,1.05))]),mx.inputs[2]);bagla(fm,mx.outputs[0],'Base Color');tumsek(fm,br.outputs[1],-.25,.01)
bpy.ops.mesh.primitive_plane_add(size=1,location=(0,-6,0));f=bpy.context.object;f.scale=(16,14,1);f.data.materials.append(fm);bpy.ops.object.transform_apply(scale=True,location=False);ODA.append(f)
# ip
im=mat('ip',Base_Color=(.83,.74,.60,1),Roughness=.9);ZP=2.90;BY=.28
def ipz(x):return ZP+.05+.085*(x/2.6)**2
c=bpy.data.curves.new('ip','CURVE');c.dimensions='3D';s=c.splines.new('POLY');s.points.add(40)
for i in range(41):x=-2.7+5.4*i/40;s.points[i].co=(x,BY,ipz(x),1)
c.bevel_depth=.011;o=bpy.data.objects.new('ip',c);sc.collection.objects.link(o);o.data.materials.append(im);ODA.append(o)
# balonlar
bm=mat('folyo',Base_Color=(1.0,.205,.085,1),Metallic=1,Roughness=.15);n=dug(bm,'ShaderNodeTexNoise',Scale=26,Detail=4);bm.node_tree.links.new(koor(bm),n.inputs[0]);tumsek(bm,n.outputs[0],.05,.01)
H=1.12;HR=[('P',-1.60,1),('A',-.835,1),('Z',-.02,1),('A',.80,-1),('R',1.60,1)];VER={l:np.load(f'b_{l}.npz') for l in 'PAZR'};BAL=[]
def balon(i):
  for o in BAL:bpy.data.objects.remove(o)
  BAL.clear()
  for l,x,a in HR:
    d=VER[l];V=d['v'][int(i*.72) if l=='Z' else i].copy();F=d['f'];V[:,0]*=a
    if a<0:F=F[:,::-1]
    me=bpy.data.meshes.new('b');me.from_pydata((V*H).tolist(),[],F.tolist());me.shade_smooth();me.materials.append(bm);o=bpy.data.objects.new('b',me);o.location=(x,BY-.02,ZP-H);sc.collection.objects.link(o);BAL.append(o)
# TESİ
cm=mat('celik',Base_Color=(.30,.32,.35,1),Metallic=1,Roughness=.36);t=koor(cm,(1,1,40));n=dug(cm,'ShaderNodeTexNoise',Scale=5,Detail=5);cm.node_tree.links.new(t,n.inputs[0]);r=dug(cm,'ShaderNodeMapRange');r.inputs[3].default_value=.24;r.inputs[4].default_value=.50;cm.node_tree.links.new(n.outputs[0],r.inputs[0]);bagla(cm,r.outputs[0],'Roughness');n3=dug(cm,'ShaderNodeTexNoise',Scale=1.7,Detail=9);cm.node_tree.links.new(koor(cm),n3.inputs[0]);bagla(cm,rampa(cm,n3.outputs[0],[(.32,(.17,.185,.205)),(.62,(.37,.39,.42))]),'Base Color');tumsek(cm,n3.outputs[0],.12,.02)
FT=bpy.data.fonts.load('/usr/share/fonts/truetype/google-fonts/ofl/archivoblack/ArchivoBlack-Regular.ttf');BH=1.12;BLK={};XB={}
def harf(ch):
  c=bpy.data.curves.new('h','FONT');c.body=ch;c.font=FT;c.size=1;c.extrude=.2;c.bevel_depth=.014;c.bevel_resolution=3;c.offset=-.012;c.resolution_u=16;o=bpy.data.objects.new('h',c);sc.collection.objects.link(o)
  bpy.ops.object.select_all(action='DESELECT');bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.convert(target='MESH');o=bpy.context.object;return o
ref=harf('I');vz=[p.co.y for p in ref.data.vertices];KK=BH/(max(vz)-min(vz));bpy.data.objects.remove(ref)
x=-1.99
for ch in 'TESİ':
  o=harf(ch);v=[p.co.copy() for p in o.data.vertices];x0=min(p.x for p in v);wx=(max(p.x for p in v)-x0)*KK*.93
  for p,q in zip(o.data.vertices,v):p.co=((q.x-x0)*KK*.93,-q.z*1.0,q.y*KK)
  zz=min(p.co.z for p in o.data.vertices)
  if ch!='S':zz=min(zz,0)
  for p in o.data.vertices:p.co.z-=zz
  import bmesh
  b=bmesh.new();b.from_mesh(o.data);bmesh.ops.remove_doubles(b,verts=b.verts,dist=.0008);bmesh.ops.recalc_face_normals(b,faces=b.faces);b.to_mesh(o.data)
  o.data.materials.clear();o.data.materials.append(cm);o.location=(x,.02,0);XB[ch]=(x,wx);x+=wx+.115
  if ch=='İ':
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.separate(type='LOOSE');bpy.ops.object.mode_set(mode='OBJECT');P=[q for q in sc.objects if q.name.startswith('h') and q not in BLK.values()];P.sort(key=lambda q:min(p.co.z for p in q.data.vertices));print('parca',len(P));BLK['I']=P[0];BLK['o']=P[1]
  else:BLK[ch]=o
print('blok sonu',x,XB,flush=True)
for o in BLK.values():
  o.data.shade_smooth()
  q=o.modifiers.new('e','EDGE_SPLIT');q.split_angle=math.radians(35)
# ışık
def isik(loc,h,s,sy,tip='AREA'):
  l=bpy.data.lights.new('l',tip)
  if tip=='AREA':l.shape='RECTANGLE';l.size=s;l.size_y=sy
  o=bpy.data.objects.new('l',l);o.location=loc;o.rotation_euler=(Vector(h)-Vector(loc)).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(o);return o
GUN=isik((0,0,0),(0,0,-1),0,0,'SUN');GUN.data.angle=math.radians(.9)
PEN=isik((-5.2,-3.6,3.6),(0,.3,1.4),2.2,3.2);DOL=isik((4.8,-5,3.2),(0,0,1.4),2.0,4.0);LAM=isik((3.1,-1.2,3.4),(.4,.6,.9),.5,.5);TAV=isik((0,-3.2,6.2),(0,.1,1.2),5,1.1);TV=isik((-1.5,-12.4,.9),(0,.4,1.6),3.2,2.0)
km=mat('k',Base_Color=(.02,.02,.02,1))
PENC=[]
wd=bpy.data.worlds.new('w');sc.world=wd;wd.use_nodes=True;WB=wd.node_tree.nodes['Background']
def pencere(d):
  # güneş yönü d; pencere çerçevesi sahnenin 7 birim gerisinde
  for o in PENC:bpy.data.objects.remove(o)
  PENC.clear()
  if GUN.data.energy<.05:return
  d=Vector(d).normalized();M=Vector((hed[0],DY,hed[1]))-d*9;q=d.to_track_quat('-Z','Y')
  def lev(cx,cy,sx,sy):
    bpy.ops.mesh.primitive_plane_add(size=1);o=bpy.context.object;o.scale=(sx,sy,1);o.rotation_euler=q.to_euler();o.location=M+q@Vector((cx,cy,0));o.data.materials.append(km);o.visible_camera=False;o.visible_glossy=False;o.visible_diffuse=False;PENC.append(o)
  W2,H2=2.5,3.0
  lev(-W2/2-10,0,20,60);lev(W2/2+10,0,20,60);lev(0,H2/2+15,W2,30);lev(0,-H2/2-15,W2,30);lev(0,0,.11,H2);lev(0,.42,W2,.11)
hed=(0,2)
def kur(s):
  global hed
  p=plan(s);hed=p['hed'];GUN.data.energy=p['gun'][0];GUN.data.color=p['gun'][1];d=Vector(p['yon']);GUN.rotation_euler=d.to_track_quat('-Z','Y').to_euler();pencere(p['yon'])
  for o,k in((PEN,'pen'),(DOL,'dol'),(LAM,'lam'),(TAV,'tav'),(TV,'tv')):o.data.energy=p[k][0];o.data.color=p[k][1]
  WB.inputs[0].default_value=(*p['dun'],1);WB.inputs[1].default_value=1
D=15;CZ=2.2;G=5.0;c=bpy.data.cameras.new('c');c.sensor_fit='HORIZONTAL';c.sensor_width=36;co=bpy.data.objects.new('c',c);co.location=(0,-D,CZ);co.rotation_euler=(math.pi/2,0,0);sc.collection.objects.link(co);sc.camera=co;c.lens=36*D/G;c.shift_y=(1.02-CZ)/G
sc.render.engine='CYCLES';sc.cycles.max_bounces=5;sc.cycles.blur_glossy=.5;sc.cycles.sample_clamp_indirect=5;sc.cycles.use_denoising=True;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGBA'
OL=float(os.environ.get('OL','1'))
def cek(yol,W,H_,S,b=None):
  sc.render.resolution_x=int(W*OL);sc.render.resolution_y=int(H_*OL);sc.cycles.samples=S;sc.render.use_border=bool(b);sc.render.use_crop_to_border=bool(b)
  if b:sc.render.border_min_x,sc.render.border_max_x,sc.render.border_min_y,sc.render.border_max_y=b
  sc.render.filepath=yol;bpy.ops.render.render(write_still=True)
NB=len(VER['A']['v'])
if MOD=='arka':
  for ad in sys.argv[2].split(','):
    s,bl=ARKA[ad]
    if os.path.exists(f"a_{ad}.png"):continue
    kur(s);balon(int(round(SON(s)*(NB-1))));sc.render.film_transparent=False
    for o in BAL:o.visible_camera=('B' in os.environ)
    for k,o in BLK.items():o.hide_render=k not in bl
    cek(os.path.abspath(f'{"t" if OL<.5 else "a"}_{ad}.png'),1188,2112,int(os.environ.get('SP','56')));print(ad,flush=True)
elif MOD=='balon':
  sc.render.film_transparent=True
  for o in ODA:o.visible_camera=False
  for o in BLK.values():o.hide_render=True
  for i in range(int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]) if len(sys.argv)>4 else 1):
    if os.path.exists(f'b_{i:03d}.png'):continue
    s=i/(NBK-1);kur(s*6);balon(int(round(SON(s*6)*(NB-1))));cek(os.path.abspath(f'b_{i:03d}.png'),1188,2112,18,(0,1,1-1020/2112,1-580/2112));print(i,flush=True)
elif MOD=='blok':
  sc.render.film_transparent=True
  for o in ODA:o.visible_camera=False
  balon(0)
  for o in BAL:o.visible_camera=False
  for k,s in(('T',1),('E',2),('S',3),('I',4),('o',5)):
    kur(s)
    for q,o in BLK.items():o.hide_render=q!=k
    cek(os.path.abspath(f'k_{k}.png'),1188,2112,20,(0,1,1-1330/2112,1-840/2112))
