# PAZAR harfleri: folyo balon. Kumaş benzetimi basınçla şişirir, sonra basınç düşer, yerçekimiyle söner. Aşamalar npz'ye yazılır.
import bpy,sys,math,numpy as np,time
from mathutils import Vector
L=sys.argv[1];OUT=sys.argv[2]
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
c=bpy.data.curves.new('y','FONT');c.body=L;c.font=bpy.data.fonts.load('/home/claude/is/pazar/F.ttf');c.size=1.45;c.align_x='CENTER';c.extrude=.035;c.resolution_u=10
o=bpy.data.objects.new('y',c);sc.collection.objects.link(o);bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.convert(target='MESH');o=bpy.context.object
v=[p.co for p in o.data.vertices];y0,y1=min(p.y for p in v),max(p.y for p in v);x0,x1=min(p.x for p in v),max(p.x for p in v);k=1/(y1-y0)
for p in o.data.vertices:p.co=Vector(((p.co.x-(x0+x1)/2)*k*.80,-p.co.z*k,(p.co.y-y0)*k))
q=o.modifiers.new('r','REMESH');q.mode='VOXEL';q.voxel_size=.0125;bpy.ops.object.modifier_apply(modifier='r')
q=o.modifiers.new('s','SMOOTH');q.factor=.5;q.iterations=4;bpy.ops.object.modifier_apply(modifier='s')
print(L,len(o.data.vertices),flush=True)
XP={'P':.0,'A':.08,'Z':.22,'R':.0}[L];GE={'P':-11,'A':-13,'Z':-1.2,'R':-9}[L]
g=o.vertex_groups.new(name='pin');ids=[p.index for p in o.data.vertices if p.co.z>.95 and abs(p.co.x)>XP];g.add(ids,1,'REPLACE')
m=o.modifiers.new('c','CLOTH');s=m.settings;s.quality=6;s.mass=.12;s.tension_stiffness=12;s.compression_stiffness=9;s.shear_stiffness=4;s.bending_stiffness=.03;s.tension_damping=s.compression_damping=8;s.shear_damping=8;s.air_damping=3
s.use_pressure=True;s.uniform_pressure_force=0;s.vertex_group_mass='pin';s.pin_stiffness=.6;s.shrink_min=-.16;m.collision_settings.use_collision=False;m.collision_settings.use_self_collision=False
F=[(1,5),(38,10),(50,7),(62,3.6),(74,1.8),(86,.7),(98,.1),(112,-.5),(130,-.8)]
for f,p in F:s.uniform_pressure_force=p;s.keyframe_insert('uniform_pressure_force',frame=f)
sc.gravity=(0,0,0);sc.use_gravity=True
for f,a in((1,0),(45,0),(60,-1.5),(80,-4),(100,GE*.55),(130,GE)):sc.gravity=(0,0,a);sc.keyframe_insert('gravity',frame=f)
m.point_cache.frame_end=130;sc.frame_end=130;t0=time.time();R=[]
for f in range(1,131):
  sc.frame_set(f)
  if f>=38 and f%2==0:
    e=o.evaluated_get(bpy.context.evaluated_depsgraph_get());a=np.empty(len(e.data.vertices)*3,np.float32);e.data.vertices.foreach_get('co',a);R.append(a.reshape(-1,3))
me=o.data;fa=np.array([list(p.vertices) for p in me.polygons]);np.savez_compressed(OUT,v=np.array(R),f=fa);print(L,'bitti',round(time.time()-t0),[np.round((r.min(0),r.max(0)),2).tolist() for r in R[::4]],flush=True)
