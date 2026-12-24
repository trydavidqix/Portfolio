import bpy, math, sys
from mathutils import Vector
from math import sin, cos, pi
from pathlib import Path
out=Path(sys.argv[sys.argv.index('--')+1])
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def mat(name, color, metallic, roughness):
 m=bpy.data.materials.new(name);m.use_nodes=True;p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*color,1);p.inputs['Metallic'].default_value=metallic;p.inputs['Roughness'].default_value=roughness;p.inputs['Coat Weight'].default_value=.22;return m
steel=mat('Blue-grey brushed metal',(.15,.23,.36),.94,.27)
mid=mat('Carbon steel',(.045,.065,.09),.90,.32)
edge=mat('Cool polished rim',(.30,.43,.58),.92,.17)
def center(t):
 r=2.15+.66*cos(3*t)
 return Vector((r*cos(2*t),r*sin(2*t),.83*sin(3*t)))
N,M=420,48
verts=[];faces=[]
for i in range(N):
 t=i/N*2*pi;c=center(t); tangent=(center(t+.0001)-center(t-.0001)).normalized()
 radial=Vector((cos(2*t),sin(2*t),0));radial=(radial-tangent*radial.dot(tangent)).normalized()
 side=tangent.cross(radial).normalized()
 twist=1.3*sin(3*t)+t
 n=radial*cos(twist)+side*sin(twist); b=-radial*sin(twist)+side*cos(twist)
 for j in range(M):
  a=j/M*2*pi
  # Superellipse broad rounded rectangular ribbon
  u=math.copysign(abs(cos(a))**.45,cos(a))*.39
  v=math.copysign(abs(sin(a))**.45,sin(a))*.125
  verts.append(tuple(c+n*u+b*v))
for i in range(N):
 for j in range(M):
  faces.append((i*M+j,((i+1)%N)*M+j,((i+1)%N)*M+(j+1)%M,i*M+(j+1)%M))
mesh=bpy.data.meshes.new('Continuous ribbon surface');mesh.from_pydata(verts,[],faces);mesh.update()
obj=bpy.data.objects.new('Lumenva continuum',mesh);bpy.context.collection.objects.link(obj)
for m in (steel,mid,edge):obj.data.materials.append(m)
for poly in mesh.polygons:
 poly.use_smooth=True
 j=poly.index%M
 poly.material_index=2 if j in (0,1,22,23,24,25,46,47) else 0 if 2<=j<=22 else 1
obj.rotation_euler=(math.radians(21),math.radians(-18),math.radians(12))
def area(name,loc,energy,color,size,scale_y=1):
 data=bpy.data.lights.new(name,'AREA');data.energy=energy;data.color=color;data.shape='RECTANGLE';data.size=size;data.size_y=size*scale_y
 light=bpy.data.objects.new(name,data);bpy.context.collection.objects.link(light);light.location=loc;light.rotation_euler=(-light.location).to_track_quat('-Z','Y').to_euler()
area('Long softbox',(-1,-5,7),1500,(.72,.84,1),6,.31)
area('Side strip',(6,1,3),1700,(.45,.64,1),5,.14)
area('White edge',(-6,2,4),2000,(.91,.96,1),5,.20)
area('Low reflection',(1,2,-5),850,(.44,.58,.77),4,.5)
area('Top fill',(0,1,9),800,(.78,.86,1),8,.5)
bpy.ops.object.camera_add(location=(8,-10,8))
cam=bpy.context.object;cam.rotation_euler=(-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=7.6
scene=bpy.context.scene;scene.camera=cam;scene.render.engine='CYCLES';scene.cycles.samples=48;scene.cycles.use_denoising=False
scene.world.color=(.10,.10,.10);scene.render.film_transparent=True
scene.render.resolution_x=1000;scene.render.resolution_y=1000;scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGBA';scene.render.filepath=str(out)
scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - Medium High Contrast'
bpy.ops.render.render(write_still=True)
