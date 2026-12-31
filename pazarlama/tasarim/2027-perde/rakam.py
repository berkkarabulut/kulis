import bpy,math,sys
N=int(sys.argv[1]) if len(sys.argv)>1 else 64
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.samples=N; sc.cycles.use_denoising=True
sc.render.film_transparent=True; sc.render.resolution_x=560; sc.render.resolution_y=760
sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'
font=bpy.data.fonts.load('/tmp/w/dm.ttf')
def mat(name,col,met,ro,emi=None):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*col,1); b.inputs['Metallic'].default_value=met; b.inputs['Roughness'].default_value=ro
    return m
gold=mat('g',(1.0,.76,.36),1,.22)
nt=gold.node_tree; b=nt.nodes['Principled BSDF']
L=nt.links.new; N_=nt.nodes.new
geo=N_('ShaderNodeNewGeometry'); tco=N_('ShaderNodeTexCoord')
vo=N_('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value=130; L(tco.outputs['Object'],vo.inputs['Vector'])
sub=N_('ShaderNodeVectorMath'); sub.operation='SUBTRACT'; sub.inputs[1].default_value=(.5,.5,.5); L(vo.outputs['Color'],sub.inputs[0])
sca=N_('ShaderNodeVectorMath'); sca.operation='SCALE'; sca.inputs['Scale'].default_value=.95; L(sub.outputs[0],sca.inputs[0])
add=N_('ShaderNodeVectorMath'); add.operation='ADD'; L(geo.outputs['Normal'],add.inputs[0]); L(sca.outputs[0],add.inputs[1])
nor=N_('ShaderNodeVectorMath'); nor.operation='NORMALIZE'; L(add.outputs[0],nor.inputs[0])
# yuz: obje normali z ~ 1
tr=N_('ShaderNodeSeparateXYZ'); L(tco.outputs['Normal'],tr.inputs[0])
gt=N_('ShaderNodeMath'); gt.operation='GREATER_THAN'; gt.inputs[1].default_value=.995; L(tr.outputs['Z'],gt.inputs[0])
mx=N_('ShaderNodeMix'); mx.data_type='VECTOR'; L(gt.outputs[0],mx.inputs[0]); L(geo.outputs['Normal'],mx.inputs[4]); L(nor.outputs[0],mx.inputs[5]); L(mx.outputs[1],b.inputs['Normal'])
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; n=w.node_tree; bg=n.nodes['Background']
tc=n.nodes.new('ShaderNodeTexCoord'); g=n.nodes.new('ShaderNodeSeparateXYZ'); r=n.nodes.new('ShaderNodeValToRGB')
n.links.new(tc.outputs['Generated'],g.inputs[0]); 
mr=n.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value=-1; n.links.new(g.outputs['Y'],mr.inputs[0]); n.links.new(mr.outputs[0],r.inputs[0]); n.links.new(r.outputs[0],bg.inputs[0])
e=r.color_ramp.elements; e[0].color=(.12,.02,.02,1); e[1].color=(1.2,1.0,.66,1); x=e.new(.45); x.color=(.05,.01,.02,1); x=e.new(.6); x.color=(.62,.38,.14,1)
def area(loc,rot,size,en,col):
    l=bpy.data.lights.new('l','AREA'); l.energy=en; l.size=size; l.color=col; o=bpy.data.objects.new('l',l); o.location=loc; o.rotation_euler=rot; sc.collection.objects.link(o)
area((-1.6,2.2,2.2),(-.8,-.55,0),1.0,130,(1,.93,.78)); area((2.2,.4,1.6),(0,.95,0),.7,60,(1,.66,.36)); area((0,-2,1.4),(1.0,0,0),1.4,35,(1,.7,.4))
cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; cam.ortho_scale=1.0; co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co
co.location=(0.0,0,5)
for d in '2067':
    c=bpy.data.curves.new(d,'FONT'); c.font=font; c.body=d; c.size=1.18; c.extrude=.07; c.bevel_depth=.026; c.bevel_resolution=5; c.resolution_u=24
    o=bpy.data.objects.new(d,c); sc.collection.objects.link(o); c.materials.append(gold); bpy.context.view_layer.update()
    xs=[v[0] for v in o.bound_box]; ys=[v[1] for v in o.bound_box]; o.location=(-(min(xs)+max(xs))/2,-(min(ys)+max(ys))/2,0)
    print(d,max(xs)-min(xs),max(ys)-min(ys))
    p=bpy.data.objects.new('p'+d,None); sc.collection.objects.link(p); o.parent=p; p.rotation_euler=(-.10,.16,0)
    sc.render.filepath=f'/tmp/w/r{d}.png'; bpy.ops.render.render(write_still=True); o.hide_render=True
