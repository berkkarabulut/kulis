import bpy,bmesh,math,sys
from mathutils import Vector,noise
W,H,S,OUT=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
def mat(n,**k):
  m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF']
  for a,v in k.items():b.inputs[a.replace('_',' ')].default_value=v
  return m,b
# telefon
PW,PH,R,D=4.95,10.71,.80,.42
def rr(w,h,r,k=20):
  p=[]
  for cx,cz,a0 in((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
    for i in range(k+1):a=math.radians(a0+90*i/k);p.append((cx+r*math.cos(a),cz+r*math.sin(a)))
  return p
def kutu(ad,w,h,r,y0,y1,bev,m):
  P=rr(w,h,r);bm=bmesh.new();v=[bm.verts.new((x,y0,z)) for x,z in P];f=bm.faces.new(v);e=bmesh.ops.extrude_face_region(bm,geom=[f]);bmesh.ops.translate(bm,vec=(0,y1-y0,0),verts=[q for q in e['geom'] if isinstance(q,bmesh.types.BMVert)])
  bmesh.ops.recalc_face_normals(bm,faces=bm.faces);me=bpy.data.meshes.new(ad);bm.to_mesh(me);o=bpy.data.objects.new(ad,me);sc.collection.objects.link(o);me.materials.append(m)
  if bev:
    q=o.modifiers.new('b','BEVEL');q.width=bev;q.segments=6;q.limit_method='ANGLE';q.angle_limit=math.radians(50)
  me.shade_smooth();o.modifiers.new('wn','WEIGHTED_NORMAL');return o
ti,_=mat('titan',Base_Color=(.62,.50,.44,1),Metallic=1,Roughness=.26);si,_=mat('siyah',Base_Color=(.003,.003,.004,1),Roughness=.08)
g1=kutu('govde',PW+.30,PH+.30,R+.15,D/2,-D/2,.11,ti);g2=kutu('cerceve',PW+.14,PH+.14,R+.07,-D/2+.02,-D/2-.012,0,si)
btn=[kutu('b1',.10,1.1,.05,.07,-.07,.02,ti)];btn[0].location=(PW/2+.17,0,1.9)
P=rr(PW,PH,R);me=bpy.data.meshes.new('ekran');me.from_pydata([(x,-D/2-.016,z) for x,z in P],[],[tuple(range(len(P)))]);uv=me.uv_layers.new()
for l in me.loops:x,z=P[l.vertex_index];uv.data[l.index].uv=(x/PW+.5,z/PH+.5)
ek,b=mat('ekran',Base_Color=(0,0,0,1),Roughness=.10,Specular_IOR_Level=.35);im=ek.node_tree.nodes.new('ShaderNodeTexImage');im.image=bpy.data.images.load('/home/claude/is/mars/ekran.png');ek.node_tree.links.new(im.outputs['Color'],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=1.12
me.materials.append(ek);scr=bpy.data.objects.new('ekran',me);sc.collection.objects.link(scr)
if me.polygons[0].normal.y>0:me.flip_normals()
root=bpy.data.objects.new('tel',None);sc.collection.objects.link(root)
for o in[g1,g2,scr]+btn:o.parent=root
root.rotation_euler=(math.radians(-90),0,math.radians(-13));root.location=(0,0,.25)
# koltuk kumaşı: üstte buruşuk battaniye
ku,b=mat('kumas',Base_Color=(.105,.075,.135,1),Roughness=.95,Sheen_Weight=.7,Sheen_Tint=(.6,.5,1,1));nt=ku.node_tree;tc=nt.nodes.new('ShaderNodeTexCoord');w=nt.nodes.new('ShaderNodeTexWave');w.inputs['Scale'].default_value=9;w.inputs['Distortion'].default_value=1.2;w2=nt.nodes.new('ShaderNodeTexWave');w2.bands_direction='Y';w2.inputs['Scale'].default_value=9;w2.inputs['Distortion'].default_value=1.2;mm=nt.nodes.new('ShaderNodeMath');mm.operation='MULTIPLY';bp=nt.nodes.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.55;bp.inputs['Distance'].default_value=.05
for q in(w,w2):nt.links.new(tc.outputs['Object'],q.inputs['Vector'])
nt.links.new(w.outputs['Fac'],mm.inputs[0]);nt.links.new(w2.outputs['Fac'],mm.inputs[1]);nt.links.new(mm.outputs[0],bp.inputs['Height']);nt.links.new(bp.outputs[0],b.inputs['Normal'])
N=260;vs=[];fs=[]
for j in range(N+1):
  for i in range(N+1):
    x=(i/N-.5)*34;y=(j/N-.5)*44;r=max(abs(x)/3.6,abs(y)/6.6);k=min(1,max(0,(r-.85)/.9));z=1.5*k*abs(noise.noise(Vector((x*.16+y*.05,y*.10,2))))**.8+.5*k*noise.noise(Vector((x*.35,y*.22,7)))
    vs.append((x,y,z-.02))
for j in range(N):
  for i in range(N):a=j*(N+1)+i;fs.append((a,a+1,a+N+2,a+N+1))
me=bpy.data.meshes.new('b');me.from_pydata(vs,[],fs);me.shade_smooth();me.materials.append(ku);sc.collection.objects.link(bpy.data.objects.new('b',me))
def isik(loc,h,en,c,s):
  l=bpy.data.lights.new('l','AREA');l.energy=en;l.color=c;l.size=s;o=bpy.data.objects.new('l',l);o.location=loc;o.rotation_euler=(Vector(h)-Vector(loc)).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(o)
isik((-11,6,8),(0,0,0),1500,(1,.62,.36),2.5);isik((10,-3,10),(0,0,0),500,(.45,.55,1),5)
wd=bpy.data.worlds.new('w');sc.world=wd;wd.use_nodes=True;wd.node_tree.nodes['Background'].inputs[0].default_value=(.02,.02,.04,1)
c=bpy.data.cameras.new('c');c.lens=74;c.sensor_fit='HORIZONTAL';c.sensor_width=36;co=bpy.data.objects.new('c',c);co.location=(.1,-3.4,17.2);co.rotation_euler=(Vector((.1,-.55,0))-co.location).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(co);sc.camera=co
sc.render.engine='CYCLES';sc.cycles.samples=S;sc.cycles.use_denoising=True;sc.cycles.max_bounces=5;sc.render.resolution_x=W;sc.render.resolution_y=H;sc.view_settings.view_transform='Standard';sc.render.image_settings.file_format='JPEG';sc.render.image_settings.quality=97;sc.render.filepath=OUT
bpy.ops.render.render(write_still=True)
