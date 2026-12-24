"""Render the very same closed polygonal meshes used by Three.js in Blender.
The WebGL renderer is live; these frame renders add a hardware-independent
scroll-scrub fallback with the same 3D camera choreography.
"""
import bpy, json, math, sys, os, time
from pathlib import Path
from mathutils import Vector
args=sys.argv[sys.argv.index('--')+1:]
source=Path(args[0]);out=Path(args[1]);out.mkdir(parents=True,exist_ok=True)
frames=[int(x) for x in args[2].split(',')] if len(args)>2 else list(range(31))
d=json.loads(source.read_text())
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
scene=bpy.context.scene
def rgb(v):
 s=[((v>>16)&255)/255,((v>>8)&255)/255,(v&255)/255]
 return tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in s)
def material(m):
 a=bpy.data.materials.new(m['name']);a.use_nodes=True;nt=a.node_tree;nt.nodes.clear();out=nt.nodes.new('ShaderNodeOutputMaterial');em=nt.nodes.new('ShaderNodeEmission')
 # Deterministic optical material: real geometric normals supply directionality.
 # Emissive ribs have no stochastic indirect bounce noise.
 is_surface=m['name'] in ['Obsidian glass','Graphite massing','Roof / concrete','Roadbed']
 geom=nt.nodes.new('ShaderNodeNewGeometry');dot=nt.nodes.new('ShaderNodeVectorMath');dot.operation='DOT_PRODUCT';dot.inputs[1].default_value=(.34,-.53,.77);nt.links.new(geom.outputs['Normal'],dot.inputs[0])
 shade=nt.nodes.new('ShaderNodeMath');shade.operation='MULTIPLY_ADD';shade.inputs[1].default_value=.30;shade.inputs[2].default_value=.60;nt.links.new(dot.outputs['Value'],shade.inputs[0])
 cam=nt.nodes.new('ShaderNodeCameraData');fade=nt.nodes.new('ShaderNodeMapRange');fade.clamp=True;fade.inputs['From Min'].default_value=38;fade.inputs['From Max'].default_value=105;fade.inputs['To Min'].default_value=1;fade.inputs['To Max'].default_value=.035;nt.links.new(cam.outputs['View Distance'],fade.inputs['Value'])
 mul=nt.nodes.new('ShaderNodeMath');mul.operation='MULTIPLY';nt.links.new(shade.outputs[0],mul.inputs[0]);nt.links.new(fade.outputs['Result'],mul.inputs[1])
 em.inputs['Color'].default_value=(*rgb(m['color'] if is_surface else m['emit']),1)
 strength=nt.nodes.new('ShaderNodeMath');strength.operation='MULTIPLY';strength.inputs[1].default_value=(1.03 if is_surface else m['strength']*1.25);strength.name='Office energy' if 'floor' in m else 'City energy' if 'urbanBand' in m else 'Material energy';nt.links.new(mul.outputs[0],strength.inputs[0]);nt.links.new(strength.outputs[0],em.inputs['Strength'])
 nt.links.new(em.outputs[0],out.inputs['Surface']);a.diffuse_color=(*rgb(m['color']),1);return a
mats={m['name']:material(m) for m in d['materials']}
for g in d['groups']:
 vs=g['positions'];ix=g['indices'];mesh=bpy.data.meshes.new(g['name']);mesh.from_pydata([tuple(vs[i:i+3]) for i in range(0,len(vs),3)],[],[tuple(ix[j:j+3]) for j in range(0,len(ix),3)]);mesh.update()
 obj=bpy.data.objects.new(g['name'],mesh);scene.collection.objects.link(obj);obj.data.materials.append(mats[g['name']])
 # Normals on closed tubes and glass panels; keep flat architectural facets.
 for p in mesh.polygons:p.use_smooth=False
world=bpy.data.worlds.new('Midnight optical atmosphere');scene.world=world;world.use_nodes=True;w=world.node_tree.nodes.get('Background');w.inputs[0].default_value=(.018,.027,.044,1);w.inputs[1].default_value=.22
def area(name,loc,at,energy,colour,size):
 bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.name=name;o.rotation_euler=(Vector(at)-o.location).to_track_quat('-Z','Y').to_euler();o.data.energy=energy;o.data.color=colour;o.data.shape='DISK';o.data.size=size
area('Moonlight softbox',(16,-21,48),(0,0,12),3500,(.59,.77,1),30)
area('Rim blue light',(-24,17,30),(0,0,16),2200,(.32,.56,1),20)
area('Glass highlight',(13,12,16),(0,0,14),900,(.49,.72,1),14)
# Static original scene; an actual camera moves through space.
bpy.ops.object.camera_add();cam=bpy.context.object;scene.camera=cam;cam.data.sensor_width=36;cam.data.clip_start=.2;cam.data.clip_end=200
scene.render.engine='CYCLES';scene.cycles.device='CPU';scene.cycles.samples=12;scene.cycles.use_denoising=False;scene.cycles.max_bounces=0;scene.cycles.diffuse_bounces=1;scene.cycles.glossy_bounces=1;scene.cycles.transparent_max_bounces=0
scene.render.resolution_x=1200;scene.render.resolution_y=790;scene.render.resolution_percentage=100;scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGB'
scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - Medium High Contrast';scene.view_settings.exposure=-.05
scene.use_nodes=True;nodes=scene.node_tree.nodes;nodes.clear();r=nodes.new('CompositorNodeRLayers');g=nodes.new('CompositorNodeGlare');g.glare_type='FOG_GLOW';g.quality='MEDIUM';g.threshold=.72;g.size=8;g.mix=0
c=nodes.new('CompositorNodeComposite');scene.node_tree.links.new(r.outputs['Image'],g.inputs['Image']);scene.node_tree.links.new(g.outputs['Image'],c.inputs['Image'])
for i in frames:
 q=d['cameras'][i]
 for m in d['materials']:
  if 'floor' in m:
   mats[m['name']].node_tree.nodes['Office energy'].inputs[1].default_value=m['strength']*q['officeLights'][m['floor']]*1.25
  if 'urbanBand' in m:
   mats[m['name']].node_tree.nodes['City energy'].inputs[1].default_value=m['strength']*q['cityLights'][m['urbanBand']]*1.25
 cam.location=q['eye'];cam.rotation_euler=(Vector(q['look'])-cam.location).to_track_quat('-Z','Y').to_euler()
 cam.data.lens=q['pixelFocal']/960*36;cam.data.shift_x=.5-q['cx']/960;cam.data.shift_y=(q['cy']-316)/960
 scene.render.filepath=str(out/f'{i:03}.png');t=time.time();bpy.ops.render.render(write_still=True);print(f'FRAME {i} {time.time()-t:.2f}s',flush=True)
