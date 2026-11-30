"""Builds the chirp-shot Blender scene from the OpenSCAD parts and exports the web model.

Run it after ./export-parts.sh, either headless:
    blender -b -P 3d-model/blender/build_scene.py
or from Blender's Python console / the Blender MCP:
    path = "<repo>/3d-model/blender/build_scene.py"
    exec(open(path).read(), {"__file__": path})

Outputs:
    3d-model/blender/chirp-shot.blend
    web-app/public/models/chirp-shot.glb
"""

import math
import random
from pathlib import Path

import bpy

try:
    HERE = Path(__file__).resolve().parent
except NameError:  # exec() without __file__: assume Blender was started from the repository root
    HERE = Path.cwd() / "3d-model" / "blender"

PARTS_DIR = HERE / "parts"
BLEND_PATH = HERE / "chirp-shot.blend"
GLB_PATH = HERE.parent.parent / "web-app" / "public" / "models" / "chirp-shot.glb"
MM = 0.001  # OpenSCAD works in millimetres, Blender and glTF in metres

# Colours of the printed parts (PETG filament colours) and the bought parts.
PARTS = {
    "seed_tray": ("PETG leaf green", (0.13, 0.32, 0.18, 1), 0.55, 0.0),
    "perch": ("Perch wood brown", (0.36, 0.22, 0.12, 1), 0.7, 0.0),
    "electronics_box": ("PETG packet white", (0.86, 0.84, 0.78, 1), 0.45, 0.0),
    "box_lid": ("PETG packet white", (0.86, 0.84, 0.78, 1), 0.45, 0.0),
    "usb_plug": ("Rubber navy", (0.03, 0.05, 0.1, 1), 0.8, 0.0),
    "roof": ("PETG millet yellow", (0.88, 0.6, 0.05, 1), 0.5, 0.0),
    "solar_panel": ("Solar cell", (0.02, 0.04, 0.12, 1), 0.15, 0.3),
    "window_pane": ("Plexiglass", (0.75, 0.88, 0.95, 1), 0.05, 0.0),
}


def reset_scene():
    # Delete instead of loading factory settings: that would also unload add-ons (and the MCP server).
    for collection in (bpy.data.objects, bpy.data.meshes, bpy.data.materials, bpy.data.cameras, bpy.data.lights):
        for block in list(collection):
            collection.remove(block)


def material(name, color, roughness, metallic, alpha=1.0):
    existing = bpy.data.materials.get(name)
    if existing:
        return existing
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = next(node for node in mat.node_tree.nodes if node.type == "BSDF_PRINCIPLED")
    bsdf.inputs["Base Color"].default_value = color
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if alpha < 1.0:
        bsdf.inputs["Alpha"].default_value = alpha
        mat.surface_render_method = "BLENDED"
    return mat


def import_part(name):
    path = PARTS_DIR / f"{name}.stl"
    if not path.exists():
        raise FileNotFoundError(f"{path} is missing: run ./export-parts.sh first")
    bpy.ops.wm.stl_import(filepath=str(path), global_scale=MM)
    obj = bpy.context.selected_objects[0]
    obj.name = name
    label, color, roughness, metallic = PARTS[name]
    alpha = 0.35 if name == "window_pane" else 1.0
    obj.data.materials.append(material(label, color, roughness, metallic, alpha))
    # Flat-shaded CAD facets look faceted; auto smooth keeps hard edges crisp and curves smooth.
    bpy.context.view_layer.objects.active = obj
    # The importer scales the object, not the mesh: bake the scale so vertex data is in metres.
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    bpy.ops.object.shade_auto_smooth(angle=math.radians(35))
    return obj


def add_seeds(tray):
    """A handful of sunflower seeds and millet on the tray: shows what the tray is for."""
    rng = random.Random(42)  # seeded: the scene is the same at every build
    xs = [v.co.x for v in tray.data.vertices]
    ys = [v.co.y for v in tray.data.vertices]
    zs = [v.co.z for v in tray.data.vertices]
    seed_mat = material("Sunflower seed", (0.05, 0.05, 0.05, 1), 0.6, 0.0)
    millet_mat = material("Millet", (0.85, 0.65, 0.25, 1), 0.7, 0.0)
    floor_z = min(zs) + 0.004
    x_span = (min(xs) + 0.02, max(xs) - 0.02)
    y_span = (min(ys) + 0.02, min(ys) + (max(ys) - min(ys)) * 0.45)
    seeds = []
    for index in range(70):
        is_sunflower = index % 3 == 0
        size = (0.006, 0.0035, 0.0025) if is_sunflower else (0.0022, 0.0022, 0.002)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=8, ring_count=6, radius=1,
                                             location=(rng.uniform(*x_span), rng.uniform(*y_span), floor_z))
        seed = bpy.context.active_object
        seed.scale = size
        seed.rotation_euler = (0, 0, rng.uniform(0, math.pi))
        seed.data.materials.append(seed_mat if is_sunflower else millet_mat)
        seeds.append(seed)
    bpy.ops.object.select_all(action="DESELECT")
    for seed in seeds:
        seed.select_set(True)
    bpy.context.view_layer.objects.active = seeds[0]
    bpy.ops.object.join()
    seeds[0].name = "seeds"
    return seeds[0]


def scene_setup(objects):
    min_z = min(min((obj.matrix_world @ v.co).z for v in obj.data.vertices) for obj in objects)
    for obj in objects:
        obj.location.z -= min_z  # stand on the ground
    bpy.ops.object.light_add(type="SUN", location=(0.3, -0.4, 0.6))
    bpy.context.active_object.data.energy = 3
    bpy.context.active_object.rotation_euler = (math.radians(50), 0, math.radians(30))
    bpy.ops.object.camera_add(location=(0.32, -0.42, 0.26), rotation=(math.radians(70), 0, math.radians(37)))
    bpy.context.scene.camera = bpy.context.active_object


def export(objects):
    bpy.ops.object.select_all(action="DESELECT")
    for obj in objects:
        obj.select_set(True)
    GLB_PATH.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=str(GLB_PATH), export_format="GLB", use_selection=True, export_apply=True, export_yup=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(BLEND_PATH))


def main():
    reset_scene()
    objects = [import_part(name) for name in PARTS]
    tray = next(obj for obj in objects if obj.name == "seed_tray")
    objects.append(add_seeds(tray))
    scene_setup(objects)
    export(objects)
    print(f"Saved {BLEND_PATH} and {GLB_PATH}")


main()
