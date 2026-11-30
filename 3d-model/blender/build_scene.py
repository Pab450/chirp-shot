"""Builds the chirp-shot Blender scene from the OpenSCAD parts, exports the web model and renders the images.

Run it after ./export-parts.sh, either headless:
    blender -b -P 3d-model/blender/build_scene.py
or from Blender's Python console / the Blender MCP:
    path = "<repo>/3d-model/blender/build_scene.py"
    exec(open(path).read(), {"__file__": path})

Outputs:
    3d-model/blender/chirp-shot.blend         the scene
    web-app/public/models/chirp-shot.glb      the model shown on the website (feeder, seeds, one blue tit)
    3d-model/preview.png                      the README picture
    web-app/public/images/sample-visit.jpg    what the feeder camera sees: a rendered example, not a real photo
"""

import math
import random
from pathlib import Path

import bpy
from mathutils import Vector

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
MM = 0.001  # OpenSCAD works in millimetres, Blender and glTF in metres


def hex_color(value):
    """sRGB hex to the linear RGBA Blender expects."""
    channels = [int(value[i : i + 2], 16) / 255 for i in (1, 3, 5)]
    linear = [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in channels]
    return (*linear, 1.0)


# name: (material name, colour, roughness, metallic). Hidden parts stay in the file but not in the web model.
PARTS = {
    "base": ("Stone grey", "#8c8f8e", 0.85, 0.0),
    "seed_tray": ("Light wood", "#d9b98a", 0.7, 0.0),
    "perch": ("Walnut", "#7a4a28", 0.6, 0.0),
    "house": ("Falu red", "#9c2f22", 0.75, 0.0),
    "roof_front": ("Charcoal roof", "#34383d", 0.6, 0.0),
    "roof_back": ("Charcoal roof", "#34383d", 0.6, 0.0),
    "solar_panel": ("Solar cell", "#14213d", 0.15, 0.4),
    "usb_plug": ("Off-white", "#f1ede4", 0.5, 0.0),
    "window_pane": ("Plexiglass", "#cfe6f2", 0.05, 0.0),
    "electronics_box": ("Hidden PETG", "#cccccc", 0.5, 0.0),
    "box_lid": ("Hidden PETG", "#cccccc", 0.5, 0.0),
}
HIDDEN = {"electronics_box", "box_lid"}
PERCH_BAR_RADIUS = 0.006  # metres, perch_d / 2 in src/params.scad


def reset_scene():
    # Delete instead of loading factory settings: that would also unload add-ons (and the MCP server).
    for collection in (bpy.data.objects, bpy.data.meshes, bpy.data.materials, bpy.data.cameras, bpy.data.lights, bpy.data.worlds):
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


def import_part(name):
    path = PARTS_DIR / f"{name}.stl"
    if not path.exists():
        raise FileNotFoundError(f"{path} is missing: run ./export-parts.sh first")
    bpy.ops.wm.stl_import(filepath=str(path), global_scale=MM)
    obj = bpy.context.selected_objects[0]
    obj.name = name
    label, color, roughness, metallic = PARTS[name]
    obj.data.materials.append(material(label, color, roughness, metallic, 0.35 if name == "window_pane" else 1.0))
    select_only([obj])
    # The importer scales the object, not the mesh: bake the scale so vertex data is in metres.
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    # Flat-shaded CAD facets look faceted; auto smooth keeps hard edges crisp and curves smooth.
    bpy.ops.object.shade_auto_smooth(angle=math.radians(35))
    obj.hide_render = name in HIDDEN
    return obj


def world_bounds(obj):
    corners = [obj.matrix_world @ Vector(corner) for corner in obj.bound_box]
    return Vector([min(c[i] for c in corners) for i in range(3)]), Vector([max(c[i] for c in corners) for i in range(3)])


def add_seeds(tray, perch):
    """Sunflower seeds and millet on the tray floor, in front of the house."""
    rng = random.Random(42)  # seeded: the scene is the same at every build
    low, high = world_bounds(tray)
    perch_low, perch_high = world_bounds(perch)
    floor_z = low.z + 0.006  # the tray floor is a few millimetres above its lowest point
    x_span = (low.x + 0.025, high.x - 0.025)
    y_span = (perch_high.y + 0.01, perch_high.y + 0.09)
    seed_mat = material("Sunflower seed", "#1d1b1a", 0.6)
    millet_mat = material("Millet", "#e3b55a", 0.7)
    seeds = []
    for index in range(90):
        sunflower = index % 3 == 0
        bpy.ops.mesh.primitive_uv_sphere_add(segments=8, ring_count=6, radius=1, location=(rng.uniform(*x_span), rng.uniform(*y_span), floor_z))
        seed = bpy.context.active_object
        seed.scale = (0.0055, 0.003, 0.0022) if sunflower else (0.0022, 0.0022, 0.0019)
        seed.rotation_euler = (0, 0, rng.uniform(0, math.pi))
        seed.data.materials.append(seed_mat if sunflower else millet_mat)
        seeds.append(seed)
    select_only(seeds)
    bpy.ops.object.join()
    seeds[0].name = "seeds"
    seeds[0].data.name = "seeds"
    return seeds[0]


def add_blue_tit(perch):
    """A stylised blue tit, about 11 cm long, standing on the perch and facing the camera window (+Y)."""
    low, high = world_bounds(perch)
    # The bounding box also holds the arms: the bar axis is one bar radius (perch_d / 2 = 6 mm) from its front.
    top = Vector(((low.x + high.x) / 2, low.y + PERCH_BAR_RADIUS, high.z))
    blue = material("Tit blue", "#2f6fb3", 0.55)
    yellow = material("Tit yellow", "#f2c230", 0.6)
    white = material("Tit white", "#f4f1ea", 0.6)
    dark = material("Tit dark", "#1b2333", 0.4)
    green = material("Tit back green", "#7f9a52", 0.6)
    parts = []

    def blob(offset, scale, mat, rotation=(0, 0, 0), segments=24):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=segments, ring_count=16, radius=1, location=top + Vector(offset), rotation=rotation)
        obj = bpy.context.active_object
        obj.scale = scale
        obj.data.materials.append(mat)
        bpy.ops.object.shade_smooth()
        parts.append(obj)

    # Offsets in metres from the top of the perch bar.
    blob((0, -0.004, 0.026), (0.022, 0.03, 0.024), yellow, rotation=(math.radians(-20), 0, 0))  # belly
    blob((0, -0.012, 0.03), (0.021, 0.028, 0.021), green, rotation=(math.radians(-20), 0, 0))  # back
    blob((0, 0.016, 0.05), (0.016, 0.016, 0.015), white)  # head
    blob((0, 0.014, 0.055), (0.0158, 0.0145, 0.0095), blue)  # cap, sunk into the head
    blob((0, 0.021, 0.047), (0.0165, 0.006, 0.004), dark)  # eye stripe
    blob((0, 0.006, 0.04), (0.0165, 0.012, 0.003), dark)  # collar
    for side in (-1, 1):
        blob((side * 0.018, -0.012, 0.03), (0.006, 0.026, 0.014), blue, rotation=(math.radians(-25), 0, 0))  # wings
        blob((side * 0.0075, 0.03, 0.049), (0.0025, 0.0025, 0.0025), dark, segments=12)  # eyes
    blob((0, -0.048, 0.022), (0.008, 0.024, 0.0025), blue, rotation=(math.radians(18), 0, 0))  # tail
    bpy.ops.mesh.primitive_cone_add(vertices=12, radius1=0.004, depth=0.009, location=top + Vector((0, 0.034, 0.046)), rotation=(math.radians(-90), 0, 0))
    beak = bpy.context.active_object
    beak.data.materials.append(dark)
    parts.append(beak)
    for side in (-1, 1):  # legs down to the bar
        bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=0.0012, depth=0.012, location=top + Vector((side * 0.006, 0.0, 0.006)))
        leg = bpy.context.active_object
        leg.data.materials.append(dark)
        parts.append(leg)
    select_only(parts)
    bpy.ops.object.join()
    bird = bpy.context.active_object
    bird.name = "blue_tit"
    bird.data.name = "blue_tit"
    # The joined object keeps the first blob's transform: bake it, so vertices are in world metres.
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    # Shrink around the feet so the bird stays on the bar: a blue tit is about as long as the house is wide.
    for vertex in bird.data.vertices:
        vertex.co = top + (vertex.co - top) * 0.85
    return bird


def stand_on_ground(objects):
    min_z = min(world_bounds(obj)[0].z for obj in objects)
    for obj in objects:
        obj.location.z -= min_z


def lights_and_world():
    world = bpy.data.worlds.new("Sky")
    world.use_nodes = True
    background = next(node for node in world.node_tree.nodes if node.type == "BACKGROUND")
    background.inputs["Color"].default_value = hex_color("#9cc7e0")
    background.inputs["Strength"].default_value = 0.9
    bpy.context.scene.world = world
    bpy.ops.object.light_add(type="SUN", location=(0.4, -0.5, 0.8))
    sun = bpy.context.active_object
    sun.name = "Sun"
    sun.data.energy = 3.2
    sun.data.angle = math.radians(8)  # soft shadows
    sun.rotation_euler = (math.radians(48), math.radians(8), math.radians(28))
    bpy.ops.object.light_add(type="AREA", location=(-0.4, -0.3, 0.35))
    fill = bpy.context.active_object
    fill.name = "Fill"
    fill.data.energy = 6
    fill.data.size = 0.6
    fill.rotation_euler = (math.radians(60), 0, math.radians(-50))


def add_ground():
    bpy.ops.mesh.primitive_plane_add(size=3, location=(0, 0, 0))
    ground = bpy.context.active_object
    ground.name = "ground"
    ground.data.materials.append(material("Lawn", "#6f8f4e", 0.95))


def look_at(camera, target):
    direction = Vector(target) - camera.location
    camera.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()


def setup_render_engine():
    scene = bpy.context.scene
    engines = [item.identifier for item in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items]
    scene.render.engine = next((name for name in ("BLENDER_EEVEE_NEXT", "BLENDER_EEVEE") if name in engines), scene.render.engine)
    scene.view_settings.view_transform = "AgX"


def render(camera, path, size, file_format, focus=None, f_stop=8.0):
    scene = bpy.context.scene
    scene.camera = camera
    scene.render.resolution_x, scene.render.resolution_y = size
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = file_format
    camera.data.dof.use_dof = focus is not None
    if focus is not None:
        camera.data.dof.focus_distance = focus
        camera.data.dof.aperture_fstop = f_stop
    path.parent.mkdir(parents=True, exist_ok=True)
    scene.render.filepath = str(path)
    bpy.ops.render.render(write_still=True)


def main():
    reset_scene()
    feeder = [import_part(name) for name in PARTS]
    by_name = {obj.name: obj for obj in feeder}
    stand_on_ground(feeder)
    seeds = add_seeds(by_name["seed_tray"], by_name["perch"])
    bird = add_blue_tit(by_name["perch"])
    visible = [obj for obj in feeder if obj.name not in HIDDEN] + [seeds, bird]

    # Web model: the visible feeder, the seeds and the bird. No ground, lights or camera.
    GLB_PATH.parent.mkdir(parents=True, exist_ok=True)
    select_only(visible)
    bpy.ops.export_scene.gltf(filepath=str(GLB_PATH), export_format="GLB", use_selection=True, export_apply=True, export_yup=True)
    for name in HIDDEN:
        by_name[name].hide_set(True)

    add_ground()
    lights_and_world()
    setup_render_engine()

    # README picture: front three-quarter, slightly above.
    bpy.ops.object.camera_add(location=(0.5, -0.42, 0.34))
    hero = bpy.context.active_object
    hero.name = "Hero camera"
    hero.data.lens = 55
    look_at(hero, (0.0, -0.02, 0.055))
    render(hero, PREVIEW_PATH, (1600, 1200), "PNG")

    # Sample visit: from the camera window, looking at the bird on the perch, like the OV2640 would.
    pane_low, pane_high = world_bounds(by_name["window_pane"])
    eye = Vector(((pane_low.x + pane_high.x) / 2, pane_low.y - 0.003, (pane_low.z + pane_high.z) / 2))
    bird_low, bird_high = world_bounds(bird)
    target = (bird_low + bird_high) / 2
    bpy.ops.object.camera_add(location=eye)
    window_camera = bpy.context.active_object
    window_camera.name = "Window camera"
    window_camera.data.lens = 24
    look_at(window_camera, target)
    render(window_camera, SAMPLE_PATH, (1024, 768), "JPEG", focus=(target - eye).length)

    bpy.ops.wm.save_as_mainfile(filepath=str(BLEND_PATH))
    print(f"Saved {BLEND_PATH}, {GLB_PATH}, {PREVIEW_PATH} and {SAMPLE_PATH}")


main()
