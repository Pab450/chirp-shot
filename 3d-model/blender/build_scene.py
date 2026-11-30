"""Builds the chirp-shot Blender scene from the OpenSCAD parts, checks the camera framing,
exports the web model and renders the images.

Run it after ./export-parts.sh, from the repository root:
    blender -b -P 3d-model/blender/build_scene.py

Outputs:
    3d-model/blender/chirp-shot.blend            the scene
    web-app/public/models/chirp-shot.glb         the model on the website (feeder, seeds, a blue tit)
    3d-model/preview.png                         the README picture
    web-app/public/images/sample-visit.jpg       what the feeder camera sees, with a 12 cm blue tit
    3d-model/renders/camera-*.png                camera views with a 15 cm bird in four poses
    web-app/public/images/assembly/exploded.jpg  exploded view
    web-app/public/images/assembly/step-*.jpg    one picture per assembly step (docs)

The camera views use the OV2640 geometry: 3.59 x 2.684 mm image area, 66 degrees diagonal,
focus on the perch. Before rendering them, the script projects every vertex of the bird and of
the roof into the camera: it fails if the bird leaves the frame or if the roof comes into it.
"""

import json
import math
import os
import random
import subprocess
import sys
from pathlib import Path

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Euler, Matrix, Vector

try:
    HERE = Path(__file__).resolve().parent
except NameError:  # exec() without __file__: assume Blender was started from the repository root
    HERE = Path.cwd() / "3d-model" / "blender"

REPO = HERE.parent.parent
PARTS_DIR = HERE / "parts"
BLEND_PATH = HERE / "chirp-shot.blend"
GLB_PATH = REPO / "web-app" / "public" / "models" / "chirp-shot.glb"
PREVIEW_PATH = HERE.parent / "preview.png"
SAMPLE_PATH = REPO / "web-app" / "public" / "images" / "sample-visit.jpg"
RENDERS = HERE.parent / "renders"
STEPS_DIR = REPO / "web-app" / "public" / "images" / "assembly"
COUPON_STL = HERE.parent / "stl" / "test_coupon.stl"
MM = 0.001  # OpenSCAD works in millimetres, Blender and glTF in metres

OV2640_SENSOR_MM = (3.59, 2.684)  # image area of the OV2640 datasheet
FRAME_MARGIN = 0.02               # the bird must stay 2 % inside every edge of the picture


def hex_color(value):
    """sRGB hex to the linear RGBA Blender expects."""
    channels = [int(value[i : i + 2], 16) / 255 for i in (1, 3, 5)]
    linear = [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in channels]
    return (*linear, 1.0)


# name: (material, colour, roughness, metallic, alpha). Printed parts first, then bought parts.
PARTS = {
    "base": ("Stone grey", "#8c8f8e", 0.85, 0.0, 1.0),
    "seed_tray": ("Light wood", "#d9b98a", 0.7, 0.0, 1.0),
    "perch": ("Walnut", "#7a4a28", 0.6, 0.0, 1.0),
    "house": ("Falu red", "#9c2f22", 0.75, 0.0, 1.0),
    "roof_front": ("Charcoal roof", "#34383d", 0.6, 0.0, 1.0),
    "roof_back": ("Charcoal roof", "#34383d", 0.6, 0.0, 1.0),
    "panel_lock": ("Charcoal roof", "#34383d", 0.6, 0.0, 1.0),
    "window_ring": ("Off-white", "#f1ede4", 0.5, 0.0, 1.0),
    "usb_plug": ("Off-white", "#f1ede4", 0.5, 0.0, 1.0),
    "electronics_box": ("Natural PETG", "#d6d9d4", 0.45, 0.0, 1.0),
    "box_lid": ("Natural PETG", "#d6d9d4", 0.45, 0.0, 1.0),
    "camera_cradle": ("Signal orange", "#e0892f", 0.5, 0.0, 1.0),
    "pir_cup": ("Signal orange", "#e0892f", 0.5, 0.0, 1.0),
    "esp32cam": ("Circuit board", "#1f5f3a", 0.5, 0.1, 1.0),
    "am312": ("Sensor white", "#f4f4ef", 0.4, 0.0, 1.0),
    "battery": ("Battery blue", "#3c6fd0", 0.4, 0.2, 1.0),
    "tp4056": ("Module blue", "#1d4fa0", 0.5, 0.1, 1.0),
    "mt3608": ("Module blue", "#1d4fa0", 0.5, 0.1, 1.0),
    "wagos": ("Wago", "#f0f0ea", 0.4, 0.0, 1.0),
    "gland": ("Black rubber", "#202020", 0.8, 0.0, 1.0),
    "silica": ("Paper", "#ffffff", 0.9, 0.0, 1.0),
    "o_rings": ("Black rubber", "#202020", 0.8, 0.0, 1.0),
    "window_disc": ("Bottle plastic", "#dff0f7", 0.05, 0.0, 0.25),
    "solar_panel": ("Solar cell", "#14213d", 0.15, 0.4, 1.0),
}
INSIDE = ["electronics_box", "box_lid", "camera_cradle", "pir_cup", "esp32cam", "battery", "tp4056", "mt3608",
          "wagos", "gland", "silica", "o_rings"]


def points():
    """Points echoed by blender/points.scad."""
    result = subprocess.run([os.environ.get("OPENSCAD", "openscad"), "-o", "/dev/stdout", "--export-format", "echo", str(HERE / "points.scad")],
                            capture_output=True, text=True, check=True)
    line = next(text for text in (result.stdout + result.stderr).splitlines() if "POINTS=" in text)
    return json.loads(line.split("POINTS=", 1)[1].rstrip('"').replace('\\"', '"'))


# --------------------------------------------------------------------- scene basics

def reset_scene():
    # Delete instead of loading factory settings: that would also unload add-ons (and the MCP server).
    for collection in (bpy.data.objects, bpy.data.meshes, bpy.data.materials, bpy.data.cameras, bpy.data.lights,
                       bpy.data.worlds, bpy.data.images):
        for block in list(collection):
            collection.remove(block)


def material(name, color, roughness, metallic=0.0, alpha=1.0):
    existing = bpy.data.materials.get(name)
    if existing:
        return existing
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = next(node for node in mat.node_tree.nodes if node.type == "BSDF_PRINCIPLED")
    bsdf.inputs["Base Color"].default_value = hex_color(color)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if alpha < 1.0:
        bsdf.inputs["Alpha"].default_value = alpha
        mat.surface_render_method = "BLENDED"
    return mat


def select_only(objects, active=None):
    bpy.ops.object.select_all(action="DESELECT")
    for obj in objects:
        obj.hide_set(False)
        obj.select_set(True)
    bpy.context.view_layer.objects.active = active or objects[0]


# Parts whose surfaces are mostly round: smooth shading. Every other part is made of flat faces:
# smooth normals spread over their long CAD triangles and show as streaks (three.js and Blender).
ROUND_PARTS = {"perch", "window_ring", "usb_plug", "o_rings", "battery", "gland", "am312"}


def import_stl(path, name, mat):
    bpy.ops.wm.stl_import(filepath=str(path), global_scale=MM)
    obj = bpy.context.selected_objects[0]
    obj.name = name
    obj.data.materials.append(mat)
    select_only([obj])
    # The importer scales the object, not the mesh: bake the scale so vertex data is in metres.
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    bpy.ops.mesh.customdata_custom_splitnormals_clear() if obj.data.has_custom_normals else None
    if name in ROUND_PARTS:
        bpy.ops.object.shade_auto_smooth(angle=math.radians(30))
    else:
        bpy.ops.object.shade_flat()
    return obj


def import_part(name):
    path = PARTS_DIR / f"{name}.stl"
    if not path.exists():
        raise FileNotFoundError(f"{path} is missing: run ./export-parts.sh first")
    return import_stl(path, name, material(*PARTS[name]))


def world_bounds(obj):
    corners = [obj.matrix_world @ Vector(corner) for corner in obj.bound_box]
    return Vector([min(c[i] for c in corners) for i in range(3)]), Vector([max(c[i] for c in corners) for i in range(3)])


def join(parts, name):
    select_only(parts)
    bpy.ops.object.join()
    obj = bpy.context.active_object
    obj.name = name
    obj.data.name = name
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    return obj


# ------------------------------------------------------------------------ the bird
# A tit built in millimetres: one metaball body painted with soft vertex colours, folded wings,
# a fan tail, a short beak, eyes with a highlight, and toes that grip the perch bar.
# BIRD_MODEL_LENGTH: beak tip to tail tip of this model, in its own millimetres.
BIRD_MODEL_LENGTH = 105.0
PERCH_RADIUS_MM = 6.0      # perch_d / 2 in src/params.scad: the toes wrap this bar

BLUE_TIT = dict(cap="#2b6cb8", face="#f3f0e6", stripe="#1b2232", bib="#1b2232", belly="#eec22c", back="#7e9a4c",
                wing="#3a79c4", primary="#2a4f86", bar="#f3f0e6", tail="#3466a8", beak="#2a2a2a", leg="#6c7d97")
GREAT_TIT = dict(cap="#141414", face="#f3f0e6", stripe="#141414", bib="#141414", belly="#e6c23a", back="#6d8a43",
                 wing="#5f7186", primary="#3d4a59", bar="#e9ece6", tail="#4d5c6e", beak="#1a1a1a", leg="#6c7d97")

DZ = -7.0   # the body sits low on the perch: tits crouch, their belly almost on the bar

def region(p, pal):
    """Colour of the body surface at p (mm, bird frame: feet at origin, facing +Y)."""
    x, y, z = p
    z -= DZ
    eye_z = 55 + (y - 22) * 0.1
    if pal is GREAT_TIT:
        if z > 44:
            cheek = y > 4 and 46 < z < eye_z - 1.2 and abs(x) > 4.5
            return "face" if cheek else "cap"
        if y > 4 and abs(x) < 3.0 + max(0.0, z - 36) * 0.25: return "bib"   # black stripe down the belly
        return "belly" if y + 0.7 * (34 - z) > 0 else "back"
    if z > 57.5 and y < 29: return "cap"
    if y > 10 and abs(z - eye_z) < 1.2 + max(0.0, 20 - y) * 0.05: return "stripe"
    if 46.5 < z < 49 and y < 16 and abs(x) > 7: return "stripe"         # dark collar behind the white cheek
    if y > 13 and 42 < z < 46.5 and abs(x) < 6: return "bib"
    if z > 45 and y > 4: return "face"
    if y + 0.7 * (34 - z) > 0 and z < 46: return "belly"
    return "back"

def metaball_body():
    mb = bpy.data.metaballs.new("body_mb"); mb.resolution = 0.6; mb.render_resolution = 0.6; mb.threshold = 0.6
    def ell(co, size, rot=(0,0,0), r=1.0, s=2.0):
        e = mb.elements.new(); e.type = "ELLIPSOID"; e.co = (co[0], co[1], co[2] + DZ); e.radius = r; e.stiffness = s
        e.size_x, e.size_y, e.size_z = size
        e.rotation = Euler([math.radians(a) for a in rot]).to_quaternion()
    ell((0, 4, 30), (15, 17, 19), (25, 0, 0), r=2.0)    # chest and belly
    ell((0, -10, 33), (13, 19, 13), (18, 0, 0), r=2.0)  # back
    ell((0, -26, 25), (8, 10, 7), (35, 0, 0), r=1.5)    # rump, under the tail
    ell((0, 18, 53), (13, 13, 12.5), r=2.0)             # head
    ell((0, 11, 45), (9, 8, 8), r=1.5)                  # neck
    obj = bpy.data.objects.new("body", mb); bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.objects.active = obj; obj.select_set(True)
    bpy.ops.object.convert(target="MESH")
    return bpy.context.active_object

def ellipsoid(name, centre, radii, rot, material, segments=32):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segments, ring_count=16, radius=1, location=centre,
                                         rotation=[math.radians(a) for a in rot])
    o = bpy.context.active_object; o.name = name; o.scale = radii
    o.data.materials.append(material); bpy.ops.object.shade_smooth()
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    return o

def feather(name, root, length, width, pitch, yaw, roll, material, thick=0.7):
    # a flat ellipsoid whose root sits at root, pointing along -Y turned by pitch (down) and yaw
    d = Vector((0, -1, 0)); d.rotate(Euler((math.radians(pitch), 0, math.radians(yaw))))
    centre = Vector(root) + d * (length / 2)
    return ellipsoid(name, centre, (width, length / 2, thick), (pitch, roll, yaw), material, 24)

def cylinder_between(name, a, b, r, material):
    a, b = Vector(a), Vector(b); d = b - a
    bpy.ops.mesh.primitive_cylinder_add(vertices=10, radius=r, depth=d.length, location=(a + b) / 2)
    o = bpy.context.active_object; o.name = name
    o.rotation_euler = d.to_track_quat("Z", "Y").to_euler()
    o.data.materials.append(material); bpy.ops.object.shade_smooth()
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    return o

def paint_body(body, pal, passes=3):
    """Plumage as vertex colours, blended over the neighbours: soft edges, like feathers."""
    mesh = body.data
    colours = [list(hex_color(pal[region(v.co, pal)])) for v in mesh.vertices]
    neighbours = [[] for _ in mesh.vertices]
    for edge in mesh.edges:
        a, b = edge.vertices
        neighbours[a].append(b); neighbours[b].append(a)
    for _ in range(passes):
        colours = [[(c[k] * 2 + sum(colours[n][k] for n in neighbours[i])) / (2 + len(neighbours[i])) for k in range(4)]
                   if neighbours[i] else c for i, c in enumerate(colours)]
    attribute = mesh.color_attributes.new("plumage", "FLOAT_COLOR", "POINT")
    for i, c in enumerate(colours):
        attribute.data[i].color = c
    m = bpy.data.materials.new(f"{body.name} plumage"); m.use_nodes = True
    nodes = m.node_tree.nodes
    bsdf = next(n for n in nodes if n.type == "BSDF_PRINCIPLED")
    colour = nodes.new("ShaderNodeVertexColor"); colour.layer_name = "plumage"
    m.node_tree.links.new(colour.outputs["Color"], bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = 0.85
    for key in ("Sheen Weight", "Sheen"):
        if key in bsdf.inputs: bsdf.inputs[key].default_value = 0.5; break
    mesh.materials.clear(); mesh.materials.append(m)


def build_bird(pal, prefix, perch_radius=6.0):
    mats = {k: material(f"{prefix} {k}", v, 0.8 if k not in ("beak", "leg") else 0.45) for k, v in pal.items()}
    body = metaball_body()
    paint_body(body, pal)
    parts = [body]
    for s in (-1, 1):
        # Folded wing on the side of the body, white bar, long primaries over the rump.
        parts.append(ellipsoid(f"wing{s}", (s * 12.0, -8, 32 + DZ), (4.6, 23, 12.5), (16, s * -8, s * -4), mats["wing"]))
        parts.append(ellipsoid(f"bar{s}", (s * 15.4, -2, 35.5 + DZ), (1.0, 10, 1.5), (16, s * -8, s * -4), mats["bar"], 16))
        for i in range(4):
            parts.append(feather(f"primary{s}{i}", (s * (11.5 - i * 1.2), -16 - i * 1.5, 28 - i * 0.6 + DZ), 22 - i * 2, 3.4,
                                 22 + i * 2, s * (3 + i * 2), s * 70, mats["primary"]))
        # Eye, with a highlight.
        parts.append(ellipsoid(f"eye{s}", (s * 10.6, 25.5, 55.5 + DZ), (1.9, 1.9, 1.9), (0, 0, 0), mats["stripe"], 16))
        parts.append(ellipsoid(f"glint{s}", (s * 12.2, 26.4, 56.3 + DZ), (0.45, 0.45, 0.45), (0, 0, 0), mats["face"], 8))
    # Tail: a fan of six feathers, down and back.
    for i, yaw in enumerate((-9, -5, -1.5, 1.5, 5, 9)):
        parts.append(feather(f"tail{i}", (yaw * 0.3, -24, 25 + abs(yaw) * 0.05 + DZ), 42 - abs(yaw) * 0.6, 3.4, 38, yaw, 0, mats["tail"], 0.6))
    # Beak: short and stout.
    bpy.ops.mesh.primitive_cone_add(vertices=16, radius1=3.0, radius2=0.25, depth=6.5, location=(0, 32.5, 52.5 + DZ),
                                    rotation=(math.radians(-96), 0, 0))
    beak = bpy.context.active_object; beak.data.materials.append(mats["beak"]); bpy.ops.object.shade_smooth()
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); parts.append(beak)
    # Legs and toes gripping the perch bar (its axis along X, its top at z = 0).
    axis_z = -perch_radius
    for s in (-1, 1):
        x = s * 4.5
        parts.append(cylinder_between(f"leg{s}", (x, 1.5, 16 + DZ), (x, 1.5, 1.2), 1.0, mats["leg"]))
        for a0, a1, name in ((90, 20, "front"), (85, 150, "back")):
            # toe: arc around the bar from angle a0 to a1 (0 = towards +Y, 90 = top)
            prev = None
            for k in range(5):
                a = math.radians(a0 + (a1 - a0) * k / 4)
                p = (x + s * (0.3 if name == "front" else -0.3), math.cos(a) * (perch_radius + 0.8), axis_z + math.sin(a) * (perch_radius + 0.8))
                if prev: parts.append(cylinder_between(f"toe{s}{name}{k}", prev, p, 0.7, mats["leg"]))
                prev = p
    bpy.ops.object.select_all(action="DESELECT")
    for p in parts: p.select_set(True)
    bpy.context.view_layer.objects.active = body
    bpy.ops.object.join()
    bird = bpy.context.active_object; bird.name = prefix
    return bird


def make_bird(length_mm, palette, name):
    """A perched bird, feet on the top of the perch bar at the origin, facing +Y, in metres."""
    ratio = length_mm / BIRD_MODEL_LENGTH
    bird = build_bird(palette, name, perch_radius=PERCH_RADIUS_MM / ratio)
    scale = ratio * MM
    for vertex in bird.data.vertices:
        vertex.co *= scale
    return bird


def place_bird(bird, x_mm, perch, yaw_deg):
    """Feet on the top of the perch bar, at x along it, turned by yaw (0 = facing the camera)."""
    bird.rotation_euler = (0, 0, math.radians(yaw_deg))
    bird.location = Vector((x_mm * MM, perch[1] * MM, perch[2] * MM))
    bpy.context.view_layer.update()


# ------------------------------------------------------------------------ the seeds

def add_seeds(area, floor_mm):
    rng = random.Random(42)  # seeded: the scene is the same at every build
    (x0, y0), (x1, y1) = area
    seeds = []
    for index in range(120):
        sunflower = index % 3 == 0
        location = ((rng.uniform(x0 + 6, x1 - 6)) * MM, rng.uniform(y0 + 6, y1 - 6) * MM, (floor_mm + 1.5) * MM)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=8, ring_count=6, radius=1, location=location)
        seed = bpy.context.active_object
        seed.scale = (0.0055, 0.003, 0.0022) if sunflower else (0.0022, 0.0022, 0.0019)
        seed.rotation_euler = (0, 0, rng.uniform(0, math.pi))
        seed.data.materials.append(material("Sunflower seed", "#1d1b1a", 0.6) if sunflower else material("Millet", "#e3b55a", 0.7))
        seeds.append(seed)
    return join(seeds, "seeds")


# --------------------------------------------------------------- cameras and lights

def look_at(camera, target):
    direction = Vector(target) - camera.location
    camera.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()


def add_camera(name, location, target, lens=50):
    bpy.ops.object.camera_add(location=location)
    camera = bpy.context.active_object
    camera.name = name
    camera.data.lens = lens
    look_at(camera, target)
    return camera


def feeder_camera(p):
    """The OV2640 behind the window: same sensor, same field of view, same tilt."""
    lens = Vector(p["lens"]) * MM
    tilt = math.radians(p["camera_tilt"])
    camera = add_camera("OV2640", lens, lens + Vector((0, -1, math.tan(tilt))))
    camera.data.sensor_fit = "HORIZONTAL"
    camera.data.sensor_width, camera.data.sensor_height = OV2640_SENSOR_MM
    camera.data.lens = OV2640_SENSOR_MM[0] / 2 / math.tan(math.radians(p["hfov"]) / 2)
    camera.data.clip_start = 0.002
    camera.data.dof.use_dof = True
    camera.data.dof.focus_distance = (p["lens"][1] - p["perch"][1]) * MM
    camera.data.dof.aperture_fstop = 2.4
    # The projections below read the picture shape and the camera matrix: set them now.
    scene = bpy.context.scene
    scene.render.resolution_x, scene.render.resolution_y = 1600, 1200   # UXGA, 4:3 like the sensor
    bpy.context.view_layer.update()
    return camera


def lights_and_world(sky="#9cc7e0"):
    world = bpy.data.worlds.new("Sky")
    world.use_nodes = True
    background = next(node for node in world.node_tree.nodes if node.type == "BACKGROUND")
    background.inputs["Color"].default_value = hex_color(sky)
    background.inputs["Strength"].default_value = 0.9
    bpy.context.scene.world = world
    bpy.ops.object.light_add(type="SUN", location=(0.4, -0.5, 0.8))
    sun = bpy.context.active_object
    sun.name = "Sun"
    sun.data.energy = 3.2
    sun.data.angle = math.radians(8)
    sun.rotation_euler = (math.radians(48), math.radians(8), math.radians(28))
    bpy.ops.object.light_add(type="AREA", location=(-0.4, -0.3, 0.35))
    fill = bpy.context.active_object
    fill.name = "Fill"
    fill.data.energy = 6
    fill.data.size = 0.6
    fill.rotation_euler = (math.radians(60), 0, math.radians(-50))


def add_ground(colour="#6f8f4e"):
    bpy.ops.mesh.primitive_plane_add(size=4, location=(0, 0, -0.0002))
    ground = bpy.context.active_object
    ground.name = "ground"
    ground.data.materials.append(material(f"Ground {colour}", colour, 0.95))
    return ground


def setup_render_engine():
    scene = bpy.context.scene
    engines = [item.identifier for item in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items]
    scene.render.engine = next((name for name in ("BLENDER_EEVEE_NEXT", "BLENDER_EEVEE") if name in engines), scene.render.engine)
    scene.view_settings.view_transform = "AgX"


def render(camera, path, size, file_format):
    scene = bpy.context.scene
    scene.camera = camera
    scene.render.resolution_x, scene.render.resolution_y = size
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = file_format
    if file_format == "JPEG":
        scene.render.image_settings.quality = 85
    path.parent.mkdir(parents=True, exist_ok=True)
    scene.render.filepath = str(path)
    bpy.ops.render.render(write_still=True)


def show_only(objects):
    keep = {obj.name for obj in objects}
    for obj in bpy.context.scene.objects:
        if obj.type == "MESH":
            obj.hide_render = obj.name not in keep
            obj.hide_set(obj.name not in keep)


# ----------------------------------------------------------------- framing checks

def frame_coordinates(camera, obj):
    """Every vertex of obj in normalised camera coordinates: x and y from 0 to 1 inside the picture."""
    scene = bpy.context.scene
    matrix = obj.matrix_world
    return [world_to_camera_view(scene, camera, matrix @ vertex.co) for vertex in obj.data.vertices]


def bird_margin(camera, bird):
    coords = frame_coordinates(camera, bird)
    return min(min(c.x, 1 - c.x, c.y, 1 - c.y) for c in coords)


def roof_above_frame(p, roofs):
    """Worst case: '66 degrees' is the horizontal field (taller frame), camera at its highest tilt.
    Every roof vertex must lie above the top plane of that view."""
    lens = Vector(p["lens"]) * MM
    vfov_worst = 2 * math.degrees(math.atan(math.tan(math.radians(p["diag_fov"] / 2)) * 3 / 4))
    top_angle = math.radians(vfov_worst / 2 + 10)
    lowest = 90.0
    for roof in roofs:
        for vertex in roof.data.vertices:
            point = roof.matrix_world @ vertex.co - lens
            forward = -point.y
            angle = math.degrees(math.atan2(point.z, forward))
            if forward > 0:
                lowest = min(lowest, angle)
    return lowest, math.degrees(top_angle)


# --------------------------------------------------------------------- the scene

def main():
    p = points()
    reset_scene()
    objects = {name: import_part(name) for name in PARTS}
    seeds = add_seeds(p["seed_area"], p["tray_floor"])
    perch = p["perch"]
    blue_tit = make_bird(115, BLUE_TIT, "blue_tit")
    place_bird(blue_tit, 8, perch, 35)   # three-quarter: a tit looks sideways, its face reads best
    check_bird = make_bird(150, GREAT_TIT, "bird_15cm")
    objects["window_disc"].hide_render = True

    export_web_model(objects, seeds, blue_tit)

    add_ground()
    lights_and_world()
    setup_render_engine()

    # ---- Framing checks with the 15 cm bird, then the camera views.
    camera = feeder_camera(p)
    half = p["perch_inner_length"] / 2
    poses = [("front", 0, 0), ("perch-end", half - 5, 0), ("three-quarter", 0, 45), ("profile", 0, 90)]
    failures = []
    exterior = [objects[name] for name in PARTS if name not in INSIDE and name != "window_disc"] + [seeds]
    for label, x, yaw in poses:
        place_bird(check_bird, x, perch, yaw)
        margin = bird_margin(camera, check_bird)
        status = "ok  " if margin >= FRAME_MARGIN else "FAIL"
        print(f"{status} 15 cm bird, {label}: {margin * 100:.1f} % from the nearest edge of the picture")
        if margin < FRAME_MARGIN:
            failures.append(label)
        show_only(exterior + [check_bird])
        render(camera, RENDERS / f"camera-{label}.png", (800, 600), "PNG")
    lowest, top = roof_above_frame(p, [objects["roof_front"], objects["roof_back"]])
    print(f"{'ok  ' if lowest > top else 'FAIL'} roof: lowest point {lowest:.1f} degrees above the lens axis, top of the view {top:.1f}")
    if lowest <= top:
        failures.append("roof")

    show_only(exterior + [blue_tit])
    render(camera, SAMPLE_PATH, (1024, 768), "JPEG")

    # ---- README picture: front three-quarter, slightly above.
    hero = add_camera("Hero camera", (0.44, -0.50, 0.28), (0.0, -0.045, 0.06), lens=50)
    show_only(exterior + [blue_tit, bpy.data.objects["ground"]])
    render(hero, PREVIEW_PATH, (1600, 1200), "PNG")

    # ---- Exploded view and assembly steps.
    render_exploded(objects, p)
    render_steps(objects, p, blue_tit, seeds)

    bpy.ops.wm.save_as_mainfile(filepath=str(BLEND_PATH))
    print(f"Saved {BLEND_PATH}, {GLB_PATH}, {PREVIEW_PATH}, {SAMPLE_PATH}, {RENDERS} and {STEPS_DIR}")
    if failures:
        print(f"FRAMING FAILED: {', '.join(failures)}")
        sys.exit(1)


# Assembly direction of each part (mm), the same as explode in src/assembly.scad.
EXPLODE = {
    "seed_tray": (0, -1.2, 0), "perch": (0, -2, 0), "electronics_box": (0, 0, 0.4), "box_lid": (0, 0, 1.6),
    "camera_cradle": (0, 0, 1.0), "pir_cup": (0, 0, 1.0), "esp32cam": (0, 0, 1.0), "am312": (0, 0, 1.0),
    "window_ring": (0, -0.9, 0.4), "window_disc": (0, -0.6, 0.4), "usb_plug": (0.9, 0, 0.4), "house": (0, 0, 2.2),
    "roof_front": (0, -0.4, 2.8), "roof_back": (0, 0.4, 3.0), "panel_lock": (0, 0.4, 3.4), "solar_panel": (0, 0.4, 3.2),
    "battery": (0, 0, 0.4), "tp4056": (0, 0, 0.4), "mt3608": (0, 0, 0.4), "wagos": (0, 0, 0.4), "gland": (0, 0, 0.4),
    "silica": (0, 0, 1.6), "o_rings": (0, 0, 0.4),
}


def export_web_model(objects, seeds, bird):
    """Every part, the seeds and the blue tit, for the website. Each part carries, as glTF extras,
    its assembly direction ("explode", Blender axes, mm per unit) and its group: the site explorer
    reads them. No ground, lights or camera."""
    for name, obj in objects.items():
        obj["explode"] = list(EXPLODE.get(name, (0, 0, 0)))
        obj["group"] = "electronics" if name in ELECTRONICS else "seal" if name in SEALS else "printed"
    seeds["explode"], seeds["group"] = list(EXPLODE["seed_tray"]), "scene"
    bird["explode"], bird["group"] = [0, -2.6, 0.6], "scene"
    # The bird is a fine metaball mesh: a lighter copy is enough on a phone.
    decimate = bird.modifiers.new("web", "DECIMATE")
    decimate.ratio = 0.25
    GLB_PATH.parent.mkdir(parents=True, exist_ok=True)
    select_only(list(objects.values()) + [seeds, bird])
    bpy.ops.export_scene.gltf(filepath=str(GLB_PATH), export_format="GLB", use_selection=True, export_apply=True,
                              export_yup=True, export_extras=True)
    bird.modifiers.remove(decimate)


ELECTRONICS = {"esp32cam", "am312", "battery", "tp4056", "mt3608", "wagos", "gland", "silica", "solar_panel"}
SEALS = {"o_rings", "window_disc"}


def offset(objects, moves):
    """Moves objects by moves[name] (mm); returns a function that puts them back."""
    saved = {name: objects[name].location.copy() for name in moves}
    for name, move in moves.items():
        objects[name].location = saved[name] + Vector(move) * MM
    def restore():
        for name, location in saved.items():
            objects[name].location = location
    return restore


def render_exploded(objects, p):
    distance = 60
    restore = offset(objects, {name: Vector(direction) * distance for name, direction in EXPLODE.items()})
    objects["window_disc"].hide_render = False
    show_only(list(objects.values()) + [bpy.data.objects["ground"]])
    bpy.context.scene.render.resolution_x, bpy.context.scene.render.resolution_y = 1600, 1200
    camera = fit_camera("Exploded camera", (0.75, -0.85, 0.75), list(objects.values()), margin=1.03)
    render(camera, STEPS_DIR / "exploded.jpg", (1600, 1200), "JPEG")
    restore()
    objects["window_disc"].hide_render = True


# Each step: (file name, parts shown, parts that move in with their offset in mm, view direction).
# The camera looks along the direction and frames everything shown (fit_camera).
BENCH = (0.55, 0.65, 0.95)   # into the box, from behind, right and above
FRONT = (0.75, -0.85, 0.55)  # the feeder, front three-quarter
SIDE = (1.0, 0.15, 0.45)     # from the right side

STEPS = [
    ("step-01-camera", ["camera_cradle", "esp32cam"], {"esp32cam": (0, 0, 45)}, (0.9, -0.6, 0.5)),
    ("step-02-camera-in-box", ["electronics_box", "camera_cradle", "esp32cam"], {"camera_cradle": (0, 0, 60), "esp32cam": (0, 0, 60)}, BENCH),
    ("step-03-pir", ["electronics_box", "camera_cradle", "esp32cam", "pir_cup", "am312", "o_rings"],
     {"pir_cup": (0, 0, 50), "am312": (0, 0, 50)}, BENCH),
    ("step-04-battery-modules", ["electronics_box", "camera_cradle", "esp32cam", "pir_cup", "am312", "o_rings", "battery", "tp4056", "mt3608", "wagos"],
     {"battery": (0, 0, 50), "tp4056": (0, 0, 60), "mt3608": (0, 0, 60), "wagos": (0, 0, 40)}, BENCH),
    ("step-05-gland-lid", ["electronics_box", "camera_cradle", "esp32cam", "pir_cup", "am312", "o_rings", "battery", "tp4056", "mt3608", "wagos", "gland", "box_lid", "silica"],
     {"gland": (0, 0, -35), "box_lid": (0, 0, 60), "silica": (0, 0, 60)}, BENCH),
    ("step-06-box-on-base", ["base", "electronics_box", "box_lid", "gland", "o_rings"], {"electronics_box": (0, 0, 50), "box_lid": (0, 0, 50), "gland": (0, 0, 50), "o_rings": (0, 0, 50)}, FRONT),
    ("step-07-roof", ["house", "roof_front", "roof_back", "solar_panel", "panel_lock"],
     {"roof_front": (0, -25, 35), "roof_back": (0, 25, 45), "solar_panel": (0, 25, 70), "panel_lock": (60, 25, 75)}, FRONT),
    ("step-08-house", ["base", "electronics_box", "box_lid", "house", "roof_front", "roof_back", "solar_panel", "panel_lock"],
     {"house": (0, -8, 70), "roof_front": (0, -8, 70), "roof_back": (0, -8, 70), "solar_panel": (0, -8, 70), "panel_lock": (0, -8, 70)}, FRONT),
    ("step-09-window", ["base", "electronics_box", "house", "roof_front", "roof_back", "solar_panel", "panel_lock", "o_rings", "window_disc", "window_ring", "am312"],
     {"window_disc": (0, -35, 0), "window_ring": (0, -60, 0)}, FRONT),
    ("step-10-usb-plug", ["base", "electronics_box", "house", "roof_front", "roof_back", "solar_panel", "panel_lock", "window_disc", "window_ring", "usb_plug", "am312"],
     {"usb_plug": (45, 0, 0)}, SIDE),
    ("step-11-trough-perch", ["base", "electronics_box", "house", "roof_front", "roof_back", "solar_panel", "panel_lock", "window_disc", "window_ring", "usb_plug", "am312", "seed_tray", "perch"],
     {"seed_tray": (0, -45, 0), "perch": (0, -80, 0)}, FRONT),
]


def fit_camera(name, direction, objects, margin=1.12):
    """A camera looking along -direction that frames every vertex of objects, with a margin."""
    bpy.context.view_layer.update()
    points = [obj.matrix_world @ vertex.co for obj in objects for vertex in obj.data.vertices]
    centre = sum(points, Vector()) / len(points)
    points = [centre + (point - centre) * margin for point in points]
    camera = add_camera(name, centre + Vector(direction).normalized(), centre, lens=50)
    bpy.context.view_layer.update()
    flat = [value for point in points for value in point]
    location, _ = camera.camera_fit_coords(bpy.context.evaluated_depsgraph_get(), flat)
    camera.location = location
    return camera


def render_steps(objects, p, blue_tit, seeds):
    ground = bpy.data.objects["ground"]
    ground.data.materials[0] = material("Bench", "#e9e6df", 0.9)
    world = bpy.context.scene.world
    next(node for node in world.node_tree.nodes if node.type == "BACKGROUND").inputs["Color"].default_value = hex_color("#f4f2ec")
    objects["window_disc"].hide_render = False
    box_bottom = world_bounds(objects["electronics_box"])[0].z
    scene = bpy.context.scene
    scene.render.resolution_x, scene.render.resolution_y = 1200, 900
    for index, (name, shown, moves, direction) in enumerate(STEPS, start=1):
        # Box steps happen on the bench: the box stands on it.
        ground.location.z = box_bottom - 0.0002 if "base" not in shown and "house" not in shown else -0.0002
        restore = offset(objects, moves)
        show_only([objects[part] for part in shown] + [ground])
        camera = fit_camera(f"Step {index} camera", direction, [objects[part] for part in shown])
        render(camera, STEPS_DIR / f"{name}.jpg", (1200, 900), "JPEG")
        restore()
    ground.location.z = -0.0002
    # Test coupon, alone on the bench, before everything.
    coupon = import_stl(COUPON_STL, "test_coupon", material("Coupon PETG", "#d6d9d4", 0.45))
    coupon.location = (-0.03, -0.03, 0)
    show_only([coupon, ground])
    camera = fit_camera("Coupon camera", (0.6, -0.8, 0.9), [coupon])
    render(camera, STEPS_DIR / "step-00-test-coupon.jpg", (1200, 900), "JPEG")
    # Last step: the finished feeder, with seeds and a bird.
    finished = [objects[name] for name in PARTS if name not in INSIDE and name != "window_disc"] + [seeds, blue_tit]
    show_only(finished + [ground])
    camera = fit_camera("Step done camera", FRONT, finished, margin=1.05)
    render(camera, STEPS_DIR / "step-12-done.jpg", (1200, 900), "JPEG")
    objects["window_disc"].hide_render = True


main()
