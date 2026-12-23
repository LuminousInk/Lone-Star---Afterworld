"""Small mesh batcher for the opening's Blender environment.

Metres in a right-handed world. The observer looks north along Y.
All geometry is procedural. Terrain and patina use the game's own tiles.
"""
import bpy
from math import sin, cos, sqrt, pi, tau
from mathutils import Vector, Euler
from pathlib import Path
from random import Random

F, H, EYE = 1.09, .728, 4.8
def sx(u,depth):
    return (u-.5)*depth*1.5/F
def z_at(v,depth):
    return EYE+(H-v)*depth/F
def xyz(u,v,depth):
    return Vector((sx(u,depth),depth,z_at(v,depth)))

def reset(width,samples,out):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene=bpy.context.scene
    scene.render.engine='CYCLES'
    scene.cycles.device='CPU'
    scene.cycles.samples=samples
    scene.cycles.seed=4821
    scene.cycles.max_bounces=3
    scene.cycles.use_denoising=True
    scene.render.film_transparent=True
    scene.render.threads_mode='FIXED'
    scene.render.threads=3
    scene.render.resolution_x=width
    scene.render.resolution_y=round(width/1.5)
    scene.render.resolution_percentage=100
    scene.view_settings.view_transform='AgX'
    scene.view_settings.look='AgX - Medium High Contrast'
    scene.render.image_settings.file_format='PNG'
    scene.render.image_settings.color_mode='RGBA'
    scene.render.filepath=str(out)
    lens=bpy.data.cameras.new('Super 35')
    camera=bpy.data.objects.new('The last junction',lens)
    scene.collection.objects.link(camera)
    scene.camera=camera
    lens.lens,lens.sensor_fit,lens.sensor_width=24*F,'HORIZONTAL',36
    lens.shift_y=(H-.50)/1.5
    camera.location=(0,0,EYE)
    camera.rotation_euler=(pi/2,0,0)
    lens.clip_end=8400
    scene.world=bpy.data.worlds.new('The blue hour')
    bg=scene.world.node_tree.nodes.get('Background')
    bg.inputs['Color'].default_value=(.137,.246,.315,1)
    bg.inputs['Strength'].default_value=.44
    def sun(name,pos,power,spread,rgb):
        light=bpy.data.lights.new(name,'SUN')
        body=bpy.data.objects.new(name,light)
        scene.collection.objects.link(body)
        body.rotation_euler=(-Vector(pos)).to_track_quat('-Z','Y').to_euler()
        light.angle,light.energy,light.color=spread,power,rgb
    sun('Break in the dust',(.095,1.09,.314),9.2,.048,(1,.345,.073))
    sun('Blue reflection',(.36,.2,1),.48,1.1,(.307,.66,.929))
    sun('Red sky',(-1,-.83,.62),.26,.65,(1,.438,.22))
    return scene

def material(name,color,metal=0,rough=.68,tile=None,scale=.97,bump=.34,emit=0):
    mat=bpy.data.materials.new(name)
    mat.use_nodes=True
    nt=mat.node_tree
    new,wire=nt.nodes.new,nt.links.new
    bsdf=nt.nodes['Principled BSDF']
    bsdf.inputs['Metallic'].default_value=metal
    bsdf.inputs['Roughness'].default_value=rough
    bsdf.inputs['Base Color'].default_value=(*color,1)
    if emit:
        bsdf.inputs['Emission Color'].default_value=(*color,1)
        bsdf.inputs['Emission Strength'].default_value=emit
    if tile:
        coord=new('ShaderNodeTexCoord')
        mul=new('ShaderNodeVectorMath')
        mul.operation='SCALE'
        wire(coord.outputs['Object'],mul.inputs[0])
        mul.inputs['Scale'].default_value=scale
        tex=new('ShaderNodeTexImage')
        tex.projection='BOX'
        tex.projection_blend=.21
        tex.image=bpy.data.images.load(str(Path('vendor/terrain',tile+'.webp').resolve()),check_existing=True)
        wire(mul.outputs[0],tex.inputs['Vector'])
        paint=new('ShaderNodeMixRGB')
        paint.blend_type='MULTIPLY'
        paint.inputs[0].default_value=1.
        paint.inputs[1].default_value=(*color,1)
        wire(tex.outputs['Color'],paint.inputs[2])
        wire(paint.outputs[0],bsdf.inputs['Base Color'])
        scars=new('ShaderNodeBump')
        scars.inputs['Strength'].default_value=bump
        scars.inputs['Distance'].default_value=.23/scale
        wire(tex.outputs[0],scars.inputs['Height'])
        wire(scars.outputs[0],bsdf.inputs['Normal'])
    # Several kilometres of backlit smoke. Interpolate in radiance with
    # camera depth, so that roads, scaffolds and other long forms recede
    # smoothly along their length in a single render.
    camera=new('ShaderNodeCameraData')
    distance=new('ShaderNodeMath')
    distance.operation='DIVIDE'
    distance.inputs[1].default_value=3200.
    wire(camera.outputs['View Z Depth'],distance.inputs[0])
    ramp=new('ShaderNodeValToRGB')
    wire(distance.outputs[0],ramp.inputs[0])
    stops=ramp.color_ramp.elements
    for d,a in [(12,0),(32,.003),(60,.009),(108,.028),(202,.061),(360,.115),(600,.147),(920,.244),(1300,.359),(1880,.62),(2610,.818)]:
        s=stops.new(d/3200.)
        s.color=(a,a,a,1.)
    haze=new('ShaderNodeEmission')
    haze.inputs['Color'].default_value=(1.09,.269,.059,1)
    haze.inputs['Strength'].default_value=.406
    mix=new('ShaderNodeMixShader')
    wire(ramp.outputs[0],mix.inputs[0])
    wire(bsdf.outputs[0],mix.inputs[1])
    wire(haze.outputs[0],mix.inputs[2])
    wire(mix.outputs[0],nt.nodes['Material Output'].inputs[0])
    return mat

class Set:
    def __init__(self):
        self.vertices=[]
        self.polygons=[]
        self.assignments=[]
        self.materials=[]
        self.table={}
    def shade(self,paint):
        if paint not in self.table:
            self.table[paint]=len(self.materials)
            self.materials.append(paint)
        return self.table[paint]
    def append(self,vertices,faces,paint):
        n=len(self.vertices)
        self.vertices.extend(vertices)
        mat=self.shade(paint)
        for face in faces:
            self.polygons.append(tuple(n+i for i in face))
            self.assignments.append(mat)
    def face(self,p,points):
        self.append(points,[range(len(points))],p)
    def box(self,p,center,size,rotate=None):
        x,y,z=[v*.5 for v in size]
        corners=[(-x,-y,-z),(x,-y,-z),(x,y,-z),(-x,y,-z),
                 (-x,-y,z),(x,-y,z),(x,y,z),(-x,y,z)]
        if rotate:
            m=rotate if hasattr(rotate,'col') else Euler(rotate).to_matrix()
            c=Vector(center)
            verts=[tuple(m@Vector(v)+c) for v in corners]
        else:
            x,y,z=center
            verts=[(x+a,y+b,z+c) for a,b,c in corners]
        self.append(verts,[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],p)
    def span(self,p,a,b,w,d=None):
        a,b=Vector(a),Vector(b)
        axis=b-a
        rot=axis.to_track_quat('Z','Y').to_matrix()
        self.box(p,(a+b)*.5,(w,d if d else w,axis.length),rot)
    def tube(self,p,a,b,r,n=6,r2=None,cap=True):
        a,b=Vector(a),Vector(b)
        if r2 is None:r2=r
        axis=(b-a).normalized()
        side=axis.cross(Vector((0,1,0) if abs(axis.y)<.85 else (1,0,0))).normalized()
        other=axis.cross(side)
        ring=[side*cos(tau*i/n)+other*sin(tau*i/n) for i in range(n)]
        verts=[tuple(a+d*r) for d in ring]+[tuple(b+d*r2) for d in ring]
        faces=[(j,(j+1)%n,n+(j+1)%n,n+j) for j in range(n)]
        if cap:faces.extend((list(reversed(range(n))),list(range(n,n+n))))
        self.append(verts,faces,p)
    def cable(self,p,a,b,sag,r,n=18):
        a,b=Vector(a),Vector(b)
        prev=a
        for i in range(1,n+1):
            u=i/n
            pt=a.lerp(b,u)+Vector((0,0,-sag*4*u*(1-u)))
            self.tube(p,prev,pt,r,4,cap=False)
            prev=pt
    def finish(self,name):
        shape=bpy.data.meshes.new(name)
        shape.from_pydata(self.vertices,[],self.polygons)
        for p in self.materials:shape.materials.append(p)
        shape.polygons.foreach_set('material_index',self.assignments)
        shape.update()
        obj=bpy.data.objects.new(name,shape)
        bpy.context.scene.collection.objects.link(obj)
        print('Set',name,len(self.vertices),'vertices /',len(self.assignments),'faces',flush=True)
        return obj
