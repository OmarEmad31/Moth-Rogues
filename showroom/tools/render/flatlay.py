"""Render one garment as a studio flat-lay in Blender (Cycles).

    blender -b --python flatlay.py -- job.json

The garment is the mockup's own silhouette, built as a two-layer cloth
"pillow" (front and back panels joined at the edge, like a real garment
lying flat), dropped onto the floor with a physical cloth simulation so it
settles with natural folds. The mockup print (prep.py) is mapped on in the
garment's flat rest shape, so colours, stripes, collars and print positions
stay exactly where the mockup puts them. Scanned CC0 fabric (Poly Haven)
adds the knit or weave, its relief and its sheen.

job.json:
  prep      folder from prep.py (print.png, seam.png, shape.json)
  out       output PNG (RGBA, the floor shadow kept in alpha)
  fabric    {"diff", "nor", "rough", "tile_m"}  scan maps and their real size
  m_per_px  real metres per mockup pixel
  cloth     "jersey" | "denim" | "pique"
  thickness pillow thickness in metres (cloth layers plus air)
  seed      wrinkle seed
  px_per_m  output resolution
  samples   Cycles samples
"""
import bpy, json, math, os, sys
import numpy as np
from mathutils import Vector, noise

job = json.load(open(sys.argv[sys.argv.index("--") + 1]))
shape = json.load(open(os.path.join(job["prep"], "shape.json")))
S = job["m_per_px"]
W, H, PAD = shape["w"], shape["h"], shape["pad"]
CLOTH = {
    "jersey": dict(bend=10, stiff=40, mass=0.15, sheen=0.45, rough=(0.78, 0.98), amp=0.04, wave=0.6),
    "pique":  dict(bend=0.8, stiff=45, mass=0.17, sheen=0.35, rough=(0.75, 0.97), amp=0.012, wave=0.2),
    "denim":  dict(bend=25,  stiff=60, mass=0.3,  sheen=0.12, rough=(0.72, 0.95), amp=0.02, wave=0.6),
    "twill":  dict(bend=1.5,  stiff=30, mass=0.25, sheen=0.2,  rough=(0.7, 0.95), amp=0.0, wave=0.2),
}[job.get("cloth", "jersey")]

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

def to_m(x, y):
    return Vector(((x - W / 2) * S, -(y - H / 2) * S, 0))

# ---------- the garment pillow ----------
cu = bpy.data.curves.new("outline", "CURVE")
cu.dimensions = "2D"; cu.fill_mode = "BOTH"
T = job.get("thickness", 0.012)
# Built 4x thicker, remeshed, then flattened: the voxel remesh needs several
# voxels across the thickness to give a clean, evenly rounded edge.
TALL = 4.0
cu.extrude = (T * TALL) / 2 - 0.006
cu.bevel_depth = 0.006; cu.bevel_resolution = 3
sp = cu.splines.new("POLY")
pts = shape["outline"]
sp.points.add(len(pts) - 1)
for p, (x, y) in zip(sp.points, pts):
    v = to_m(x, y); p.co = (v.x, v.y, 0, 1)
sp.use_cyclic_u = True
ob = bpy.data.objects.new("garment", cu)
scene.collection.objects.link(ob)
bpy.context.view_layer.objects.active = ob; ob.select_set(True)
bpy.ops.object.convert(target="MESH")
rm = ob.modifiers.new("remesh", "REMESH"); rm.mode = "VOXEL"; rm.voxel_size = job.get("voxel", 0.006)
bpy.ops.object.modifier_apply(modifier="remesh")
me = ob.data
for v in me.vertices: v.co.z /= TALL
for f in me.polygons: f.use_smooth = True

# UVs: the flat rest shape, projected straight onto the mockup.
uv = me.uv_layers.new(name="UV")
for loop in me.loops:
    co = me.vertices[loop.vertex_index].co
    x = co.x / S + W / 2 + PAD
    y = -co.y / S + H / 2 + PAD
    uv.data[loop.index].uv = (x / (W + 2 * PAD), 1 - y / (H + 2 * PAD))

# Start shape: lifted, gently waved and bunched, so it settles with folds.
ob.shape_key_add(name="rest")
start = ob.shape_key_add(name="start"); start.value = 1
rng = job.get("seed", 1)
for i, v in enumerate(me.vertices):
    c = v.co
    wv = job.get("wave", CLOTH["wave"])
    n = noise.fractal(Vector((c.x / wv + rng, c.y / wv - rng, 0.3 * rng)), 0.5, 2.0, job.get("octaves", 1))
    start.data[i].co = Vector((c.x * job.get("bunch", 1.0), c.y * job.get("bunch_y", 1.0), c.z + 0.02 + job.get("amp", CLOTH["amp"]) * n))
ob.active_shape_key_index = 1

floor_me = bpy.data.meshes.new("floor")
floor_me.from_pydata([(-4, -4, 0), (4, -4, 0), (4, 4, 0), (-4, 4, 0)], [], [(0, 1, 2, 3)])
floor = bpy.data.objects.new("floor", floor_me); scene.collection.objects.link(floor)
fcol = floor.modifiers.new("col", "COLLISION")
floor.collision.cloth_friction = 12; floor.collision.thickness_outer = 0.0015

cl = ob.modifiers.new("cloth", "CLOTH"); s = cl.settings
s.quality = 7; s.mass = CLOTH["mass"]
s.tension_stiffness = s.compression_stiffness = CLOTH["stiff"]; s.shear_stiffness = CLOTH["stiff"] * 0.5
s.bending_stiffness = job.get("bend", CLOTH["bend"]); s.air_damping = 3
s.use_pressure = True; s.uniform_pressure_force = job.get("pressure", 0.35)
s.rest_shape_key = ob.data.shape_keys.key_blocks["rest"]
cs = cl.collision_settings; cs.distance_min = 0.0015; cs.collision_quality = 3
scene.frame_start, scene.frame_end = 1, job.get("frames", 50)
cl.point_cache.frame_end = scene.frame_end
for f in range(1, scene.frame_end + 1):
    scene.frame_set(f)

# Freeze the settled cloth.
dg = bpy.context.evaluated_depsgraph_get()
settled = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
ob.modifiers.clear(); ob.shape_key_clear(); ob.data = settled
for f in settled.polygons: f.use_smooth = True
sub = ob.modifiers.new("sub", "SUBSURF"); sub.levels = 0; sub.render_levels = 1

# ---------- material ----------
def img(path, colour):
    im = bpy.data.images.load(path); im.colorspace_settings.name = "sRGB" if colour else "Non-Color"; return im

mat = bpy.data.materials.new("fabric"); mat.use_nodes = True
nt = mat.node_tree; N = nt.nodes; L = nt.links
bsdf = N["Principled BSDF"]
tc = N.new("ShaderNodeTexCoord")
pr = N.new("ShaderNodeTexImage"); pr.image = img(os.path.join(job["prep"], "print.png"), True); pr.interpolation = "Cubic"; pr.extension = "EXTEND"
L.new(tc.outputs["UV"], pr.inputs["Vector"])
mp = N.new("ShaderNodeMapping")
mp.inputs["Scale"].default_value = ((W + 2 * PAD) * S / job["fabric"]["tile_m"], (H + 2 * PAD) * S / job["fabric"]["tile_m"], 1)
L.new(tc.outputs["UV"], mp.inputs["Vector"])
fd = N.new("ShaderNodeTexImage"); fd.image = img(job["fabric"]["diff"], True); L.new(mp.outputs["Vector"], fd.inputs["Vector"])
fn = N.new("ShaderNodeTexImage"); fn.image = img(job["fabric"]["nor"], False); L.new(mp.outputs["Vector"], fn.inputs["Vector"])
fr = N.new("ShaderNodeTexImage"); fr.image = img(job["fabric"]["rough"], False); L.new(mp.outputs["Vector"], fr.inputs["Vector"])

# Fabric detail: the scan's light and dark, centred on 1, multiplied into the print.
px = np.empty(len(fd.image.pixels), dtype=np.float32); fd.image.pixels.foreach_get(px)
lum = (px.reshape(-1, 4)[:, :3] @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32))
mean, sd = float(lum.mean()), float(lum.std()) or 0.05
bw = N.new("ShaderNodeRGBToBW"); L.new(fd.outputs["Color"], bw.inputs["Color"])
mr = N.new("ShaderNodeMapRange")
mr.inputs["From Min"].default_value = mean - 2 * sd; mr.inputs["From Max"].default_value = mean + 2 * sd
k = job.get("detail", 0.22)
mr.inputs["To Min"].default_value = 1 - k; mr.inputs["To Max"].default_value = 1 + k
L.new(bw.outputs["Val"], mr.inputs["Value"])
mix = N.new("ShaderNodeMix"); mix.data_type = "RGBA"; mix.blend_type = "MULTIPLY"; mix.inputs["Factor"].default_value = 1
L.new(pr.outputs["Color"], mix.inputs[6])
cmb = N.new("ShaderNodeCombineColor")
for c in ("Red", "Green", "Blue"): L.new(mr.outputs["Result"], cmb.inputs[c])
L.new(cmb.outputs["Color"], mix.inputs[7])
L.new(mix.outputs[2], bsdf.inputs["Base Color"])

rr = N.new("ShaderNodeMapRange")
rr.inputs["To Min"].default_value, rr.inputs["To Max"].default_value = CLOTH["rough"]
L.new(fr.outputs["Color"], rr.inputs["Value"]); L.new(rr.outputs["Result"], bsdf.inputs["Roughness"])
nm = N.new("ShaderNodeNormalMap"); nm.inputs["Strength"].default_value = job.get("relief", 0.9)
L.new(fn.outputs["Color"], nm.inputs["Color"])
sm = N.new("ShaderNodeTexImage"); sm.image = img(os.path.join(job["prep"], "seam.png"), False); sm.extension = "EXTEND"; sm.interpolation = "Cubic"
L.new(tc.outputs["UV"], sm.inputs["Vector"])
inv = N.new("ShaderNodeMath"); inv.operation = "SUBTRACT"; inv.inputs[0].default_value = 1
L.new(sm.outputs["Color"], inv.inputs[1])
bump = N.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.55; bump.inputs["Distance"].default_value = 0.0015
L.new(inv.outputs["Value"], bump.inputs["Height"]); L.new(nm.outputs["Normal"], bump.inputs["Normal"])
L.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
bsdf.inputs["Sheen Weight"].default_value = CLOTH["sheen"]; bsdf.inputs["Sheen Roughness"].default_value = 0.45
bsdf.inputs["Specular IOR Level"].default_value = 0.3
ob.data.materials.append(mat)

shadow = bpy.data.materials.new("floor"); floor.data.materials.append(shadow)
floor.is_shadow_catcher = True

# ---------- light, camera, render ----------
def area(name, loc, size, power, colour=(1, 1, 1)):
    l = bpy.data.lights.new(name, "AREA"); l.shape = "DISK"; l.size = size; l.energy = power; l.color = colour
    o = bpy.data.objects.new(name, l); o.location = loc; scene.collection.objects.link(o)
    d = Vector((0, 0, 0)) - Vector(loc); o.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
area("key", (-2.0, 1.5, 1.9), 1.8, job.get("key", 300), (1, 0.98, 0.95))
area("fill", (1.8, -0.8, 2.2), 3.5, job.get("fill", 70), (0.95, 0.97, 1))
world = bpy.data.worlds.new("w"); world.use_nodes = True
world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.5, 0.5, 0.5, 1)
world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.2
scene.world = world

xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
bw_m = (max(xs) - min(xs)) * S; bh_m = (max(ys) - min(ys)) * S
cx = ((max(xs) + min(xs)) / 2 - W / 2) * S; cy = -((max(ys) + min(ys)) / 2 - H / 2) * S
margin = 1.08
cam_d = bpy.data.cameras.new("cam"); cam_d.type = "ORTHO"; cam_d.ortho_scale = max(bw_m, bh_m) * margin
cam = bpy.data.objects.new("cam", cam_d); cam.location = (cx, cy, 3); scene.collection.objects.link(cam); scene.camera = cam
ppm = job.get("px_per_m", 1500)
r = scene.render
r.resolution_x = int(bw_m * margin * ppm); r.resolution_y = int(bh_m * margin * ppm)
r.engine = "CYCLES"; r.film_transparent = True
r.image_settings.file_format = "PNG"; r.image_settings.color_mode = "RGBA"
scene.view_settings.view_transform = "Standard"; scene.view_settings.look = "None"   # keep the mockup colours true
cy_ = scene.cycles; cy_.samples = job.get("samples", 128); cy_.use_denoising = True
try:
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = "CUDA"; prefs.get_devices()
    for d in prefs.devices: d.use = True
    cy_.device = "GPU"
except Exception as e:
    print("GPU unavailable:", e)
r.filepath = job["out"]
bpy.ops.render.render(write_still=True)
if job.get("blend"): bpy.ops.wm.save_as_mainfile(filepath=job["blend"])
print("RENDERED", job["out"], r.resolution_x, r.resolution_y)
