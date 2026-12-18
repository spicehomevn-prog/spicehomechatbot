"""SpiceHome chat mascot — the logo house come alive.

Run (from guest-chat/):
  "C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" --factory-startup --background \
      --python mascot/build_mascot.py -- <anim|still> <out_dir>

anim: idle | wave | think | happy  -> PNG frames with transparent background
still: one preview frame (frame 1 of idle) -> <out_dir>/still.png
"""
import math
import sys
import bpy

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else ['still', 'mascot/out']
import os
MODE, OUT = argv[0], os.path.abspath(argv[1])
os.makedirs(OUT, exist_ok=True)
SIZE = int(argv[2]) if len(argv) > 2 else 320
FPS = 24
FRAMES = {'idle': 48, 'wave': 48, 'think': 48, 'happy': 36, 'still': 1}[MODE]


def hexcol(h, a=1.0):
    h = h.lstrip('#')
    srgb = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    lin = [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in srgb]
    return (*lin, a)


def mat(name, color, rough=0.55, sss=0.0, emit=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    p = m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = hexcol(color)
    p.inputs['Roughness'].default_value = rough
    if sss:
        p.inputs['Subsurface Weight'].default_value = sss
        p.inputs['Subsurface Radius'].default_value = (0.4, 0.25, 0.2)
        p.inputs['Subsurface Scale'].default_value = 0.08
    if emit:
        p.inputs['Emission Color'].default_value = hexcol(color)
        p.inputs['Emission Strength'].default_value = emit
    return m


def smooth(obj, bevel=0.0, subdiv=2, segments=4):
    if bevel:
        b = obj.modifiers.new('Bevel', 'BEVEL')
        b.width = bevel
        b.segments = segments
        b.limit_method = 'NONE'
    if subdiv:
        s = obj.modifiers.new('Subd', 'SUBSURF')
        s.levels = subdiv
        s.render_levels = subdiv
    for poly in obj.data.polygons:
        poly.use_smooth = True
    return obj


def add(kind, name, loc=(0, 0, 0), scale=(1, 1, 1), rot=(0, 0, 0), parent=None, material=None, **kw):
    ops = {
        'cube': bpy.ops.mesh.primitive_cube_add,
        'sphere': bpy.ops.mesh.primitive_uv_sphere_add,
        'cyl': bpy.ops.mesh.primitive_cylinder_add,
        'cone': bpy.ops.mesh.primitive_cone_add,
        'torus': bpy.ops.mesh.primitive_torus_add,
    }
    ops[kind](location=loc, rotation=rot, **kw)
    o = bpy.context.active_object
    o.name = name
    o.scale = scale
    if material:
        o.data.materials.append(material)
    if parent:
        o.parent = parent
    return o


def empty(name, loc=(0, 0, 0), parent=None):
    o = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(o)
    o.location = loc
    if parent:
        o.parent = parent
    return o


# ── scene ────────────────────────────────────────────────────────────────
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'BLENDER_EEVEE'
sc.render.resolution_x = sc.render.resolution_y = SIZE
sc.render.film_transparent = True
sc.render.fps = FPS
sc.frame_start, sc.frame_end = 1, FRAMES
sc.render.image_settings.file_format = 'PNG'
sc.render.image_settings.color_mode = 'RGBA'
sc.view_settings.view_transform = 'Standard'
try:
    sc.eevee.taa_render_samples = 32
except AttributeError:
    pass

world = bpy.data.worlds.new('World')
sc.world = world
world.use_nodes = True
world.node_tree.nodes['Background'].inputs['Color'].default_value = hexcol('#F4EEE6')
world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.9

# Materials (brand colours, no red)
M_BODY = mat('Body', '#C4773B', rough=0.6, sss=0.15)
M_ROOF = mat('Roof', '#A8622E', rough=0.55, sss=0.1)
M_FACE = mat('Face', '#FBF1E4', rough=0.7, sss=0.1)
M_EYE = mat('Eye', '#1A1A18', rough=0.25)
M_SHINE = mat('Shine', '#FFFFFF', rough=0.2, emit=1.5)
M_BLUSH = mat('Blush', '#EFA987', rough=0.8)
M_ANISE = mat('Anise', '#7A4423', rough=0.6)
M_SEED = mat('Seed', '#E2A574', rough=0.5)

# ── character ────────────────────────────────────────────────────────────
root = empty('Root')                       # hop / tilt
body_pivot = empty('BodyPivot', (0, 0, 0), root)  # squash & stretch from the feet

body = smooth(add('cube', 'Body', (0, 0, 0.78), (0.72, 0.6, 0.62), parent=body_pivot, material=M_BODY), bevel=0.32, subdiv=2)

# Roof: triangular prism built by hand, peak up, overhanging the walls
import bmesh
def prism(name, w, d, h, z0):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    v = [bm.verts.new(c) for c in [(-w, -d, 0), (w, -d, 0), (0, -d, h), (-w, d, 0), (w, d, 0), (0, d, h)]]
    for f in [(0, 1, 2), (5, 4, 3), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)]:
        bm.faces.new([v[i] for i in f])
    bm.normal_update()
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(name, me)
    sc.collection.objects.link(o)
    o.location = (0, 0, z0)
    return o

roof = prism('Roof', 0.95, 0.74, 0.62, 1.28)
roof.parent = body_pivot
roof.data.materials.append(M_ROOF)
smooth(roof, bevel=0.12, subdiv=2)

# Speech-bubble tail (like the logo) bottom-left
tail = add('cone', 'Tail', (-0.46, 0.05, 0.12), (0.2, 0.2, 0.28), rot=(0, math.radians(200), 0), parent=body_pivot,
           material=M_BODY, vertices=16, radius1=1, depth=1)
smooth(tail, subdiv=1)

# Face plate
face = smooth(add('cube', 'Face', (0, -0.57, 0.86), (0.5, 0.06, 0.4), parent=body_pivot, material=M_FACE), bevel=0.2, subdiv=2)

eyes = []
for side in (-1, 1):
    e = add('sphere', f'Eye{side}', (side * 0.2, -0.64, 0.95), (0.075, 0.04, 0.1), parent=body_pivot, material=M_EYE,
            segments=24, ring_count=12)
    smooth(e, subdiv=0)
    s = add('sphere', f'Shine{side}', (side * 0.2 + 0.025, -0.675, 0.99), (0.022, 0.01, 0.022), parent=body_pivot,
            material=M_SHINE, segments=12, ring_count=8)
    smooth(s, subdiv=0)
    s.parent = e
    s.matrix_parent_inverse = e.matrix_world.inverted()
    b = add('sphere', f'Blush{side}', (side * 0.34, -0.62, 0.78), (0.075, 0.015, 0.045), parent=body_pivot,
            material=M_BLUSH, segments=16, ring_count=8)
    smooth(b, subdiv=0)
    eyes.append(e)

# Smile: half torus
smile = add('torus', 'Smile', (0, -0.635, 0.8), (1, 1, 1), rot=(math.radians(90), 0, 0), parent=body_pivot,
            material=M_EYE, major_radius=0.075, minor_radius=0.016, major_segments=32, minor_segments=8)
bpy.context.view_layer.objects.active = smile
bpy.ops.object.mode_set(mode='EDIT')
bm = bmesh.from_edit_mesh(smile.data)
for v in [v for v in bm.verts if v.co.y > 0.005]:   # local Y up after rotation -> keep the lower half
    bm.verts.remove(v)
bmesh.update_edit_mesh(smile.data)
bpy.ops.object.mode_set(mode='OBJECT')
smooth(smile, subdiv=1)

# Arms (pivot at the shoulder)
arms = {}
for side in (-1, 1):
    piv = empty(f'Shoulder{side}', (side * 0.68, -0.05, 0.85), body_pivot)
    a = add('sphere', f'Arm{side}', (side * 0.06, -0.04, -0.2), (0.12, 0.12, 0.24), parent=piv, material=M_BODY,
            segments=24, ring_count=12)
    a.rotation_euler = (0, side * math.radians(-12), 0)
    smooth(a, subdiv=0)
    arms[side] = piv

# Feet
for side in (-1, 1):
    f = add('sphere', f'Foot{side}', (side * 0.28, -0.12, 0.06), (0.17, 0.2, 0.08), parent=root, material=M_ROOF,
            segments=24, ring_count=12)
    smooth(f, subdiv=0)

# Star anise on the roof ridge
anise = empty('Anise', (0.0, -0.62, 1.86), body_pivot)
anise.rotation_euler = (math.radians(78), math.radians(12), 0)
anise.scale = (1.35, 1.35, 1.35)
for i in range(8):
    ang = i * math.tau / 8
    pod = add('sphere', f'Pod{i}', (math.cos(ang) * 0.1, math.sin(ang) * 0.1, 0), (0.1, 0.045, 0.04),
              rot=(0, 0, ang), parent=anise, material=M_ANISE, segments=16, ring_count=8)
    smooth(pod, subdiv=0)
    seed = add('sphere', f'Seed{i}', (math.cos(ang) * 0.11, math.sin(ang) * 0.11, 0.03), (0.025, 0.02, 0.02),
               rot=(0, 0, ang), parent=anise, material=M_SEED, segments=10, ring_count=6)
    smooth(seed, subdiv=0)
centre = add('sphere', 'AniseCentre', (0, 0, 0.01), (0.04, 0.04, 0.035), parent=anise, material=M_ANISE, segments=12, ring_count=8)
smooth(centre, subdiv=0)

# Soft contact shadow catcher
bpy.ops.mesh.primitive_plane_add(size=6, location=(0, 0, 0))
ground = bpy.context.active_object
ground.name = 'Ground'
ground.is_shadow_catcher = True
try:
    ground.visible_camera = True
except AttributeError:
    pass
gm = mat('Ground', '#FAFAF8')
ground.data.materials.append(gm)
ground.hide_render = True  # EEVEE has no shadow catcher; keep transparent background clean

# ── camera & lights ──────────────────────────────────────────────────────
cam_data = bpy.data.cameras.new('Cam')
cam_data.type = 'ORTHO'
cam_data.ortho_scale = 3.0
cam = bpy.data.objects.new('Cam', cam_data)
sc.collection.objects.link(cam)
cam.location = (0.9, -6.0, 2.4)
cam.rotation_euler = (math.radians(78), 0, math.radians(8.5))
sc.camera = cam


def light(name, kind, loc, rot, energy, color='#FFFFFF', size=2.0):
    d = bpy.data.lights.new(name, kind)
    d.energy = energy
    d.color = hexcol(color)[:3]
    if kind == 'AREA':
        d.size = size
    o = bpy.data.objects.new(name, d)
    sc.collection.objects.link(o)
    o.location = loc
    o.rotation_euler = [math.radians(a) for a in rot]
    return o


light('Key', 'AREA', (-3, -4, 5), (50, 0, -35), 650, '#FFE9D2', 4)
light('Fill', 'AREA', (4, -3, 2), (70, 0, 50), 220, '#FFF6EC', 4)
light('Rim', 'AREA', (0, 4, 4), (-50, 0, 180), 350, '#FFD9B5', 3)

# ── animation ────────────────────────────────────────────────────────────
def key(obj, path, frame, value):
    setattr(obj, path, value)
    obj.keyframe_insert(data_path=path, frame=frame)


def ease(t):
    return 0.5 - 0.5 * math.cos(math.pi * max(0.0, min(1.0, t)))


REST_ARM = {s: (0, 0, 0) for s in (-1, 1)}

for f in range(1, FRAMES + 1):
    t = (f - 1) / FRAMES            # 0..1, loops cleanly
    bob = math.sin(t * math.tau)
    z, sx, sz, tilt = 0.0, 1.0, 1.0, 0.0
    arm = {-1: (0, 0, 0), 1: (0, 0, 0)}
    eye_z, eye_up = 1.0, 0.0

    if MODE in ('idle', 'still'):
        z = 0.03 * (bob + 1)
        sz = 1 + 0.025 * bob
        sx = 1 - 0.015 * bob
        if 30 <= f <= 35:
            eye_z = 0.12 if f in (32, 33) else 0.5
    elif MODE == 'wave':
        z = 0.03 * (bob + 1)
        sz = 1 + 0.02 * bob
        tilt = math.radians(6) * math.sin(t * math.tau)
        lift = ease(min(1, t * 5)) * (1 - ease((t - 0.82) * 5.5))
        wig = math.sin(t * math.tau * 3) * math.radians(25) * lift
        arm[1] = (0, math.radians(-150) * lift + wig, 0)
        arm[-1] = (0, math.radians(10) * lift, 0)
    elif MODE == 'think':
        tilt = math.radians(9) * math.sin(t * math.tau)
        z = 0.02 * (math.sin(t * math.tau * 2) + 1)
        eye_up = 0.035
        eye_z = 0.85
        arm[1] = (0, math.radians(-95), math.radians(-20))  # hand to "chin"
        arm[-1] = (0, math.radians(8) * math.sin(t * math.tau), 0)
    elif MODE == 'happy':
        # anticipate (squash) -> jump -> land squash -> settle
        if t < 0.2:
            k = ease(t / 0.2); sz, sx = 1 - 0.16 * k, 1 + 0.1 * k
        elif t < 0.6:
            k = (t - 0.2) / 0.4; z = 0.55 * math.sin(math.pi * k); sz, sx = 1.08 - 0.08 * k, 0.95 + 0.05 * k
        elif t < 0.75:
            k = math.sin(math.pi * (t - 0.6) / 0.15); sz, sx = 1 - 0.12 * k, 1 + 0.08 * k
        up = math.sin(math.pi * min(1, t / 0.75))
        arm[1] = (0, math.radians(-140) * up, 0)
        arm[-1] = (0, math.radians(140) * up, 0)
        eye_z = 1 - 0.75 * up  # happy squint

    key(root, 'location', f, (0, 0, z))
    key(root, 'rotation_euler', f, (0, tilt, 0))
    key(body_pivot, 'scale', f, (sx, sx, sz))
    for s, piv in arms.items():
        key(piv, 'rotation_euler', f, arm[s])
    for e in eyes:
        key(e, 'scale', f, (0.075, 0.04, 0.1 * eye_z))
        key(e, 'location', f, (e.location.x, e.location.y, 0.95 + eye_up))

# Linear interpolation between per-frame keys (they are already eased)
for o in bpy.data.objects:
    ad = o.animation_data
    if ad and ad.action:
        try:
            for fc in ad.action.fcurves:
                for kp in fc.keyframe_points:
                    kp.interpolation = 'LINEAR'
        except AttributeError:
            pass  # layered actions (Blender 4.4+) — per-frame keys make interpolation irrelevant

bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, f'mascot_{MODE}.blend'))

if MODE == 'still':
    sc.frame_set(1)
    sc.render.filepath = f'{OUT}/still.png'
    bpy.ops.render.render(write_still=True)
else:
    sc.render.filepath = f'{OUT}/{MODE}/'
    bpy.ops.render.render(animation=True)
print('DONE', MODE, OUT)
