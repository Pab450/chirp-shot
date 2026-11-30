# 3D model

Parametric OpenSCAD model of the feeder: a red cottage on a stone base, with a seed tray and a perch. The camera looks through the front window at the perch, 165 mm away.

![Assembly preview](preview.png)

## Files

| Path | Content |
| --- | --- |
| `src/params.scad` | Every dimension, in mm. Edit this file to customise the model. |
| `src/helpers.scad` | Shared geometry helpers. |
| `src/<part>.scad` | One printable part. Its `<part>_in_place()` module puts it in assembled position. |
| `src/assembly.scad` | All parts in place, in colour. Preview only. |
| `stl/` | One STL per part, ready to slice. |
| `tests/fit_checks.scad` | Asserts on fit, clearances, distances and bed size. |
| `scripts/parts.list` | The printable parts. Both scripts read it. |
| `scripts/export-stl.sh` | Regenerates `stl/`. |
| `scripts/test.sh` | Test suite. Exits non-zero on failure. |
| `blender/` | Blender scene and its build script. |

## Parts

| Part | STL | Size X × Y × Z (mm) | Colour | Notes |
| --- | --- | --- | --- | --- |
| Base | `base.stl` | 132 × 118.8 × 22 | Stone grey | Box pad, screw holes, cable groove, tray pockets. |
| House | `house.stl` | 131 × 119.8 × 94 | Falu red | 3 mm walls. Print upright. Gussets take the roof screws. |
| Roof, back | `roof_back.stl` | 176 × 146.7 × 22 | Charcoal | 115 × 115 mm solar panel pocket, ridge board, cable hole. |
| Roof, front | `roof_front.stl` | 176 × 70.9 × 31.3 | Charcoal | Short slope and chimney. |
| Electronics box | `electronics_box.stl` | 110 × 59.5 × 38 | Any (hidden) | Inside 90 × 50 × 35, 3 mm walls. Camera boss, PIR, USB-C and cable holes. |
| Box lid | `box_lid.stl` | 110 × 56 × 12.5 | Any (hidden) | Gasket groove, screw bosses. |
| Seed tray | `seed_tray.stl` | 180 × 183 × 37.5 | Light wood | 2 mm drain holes (millet stays in), two fixing points, perch posts, two tabs. |
| Perch | `perch.stl` | 176 × 35 × 12 | Walnut brown | Round bar, 45° flat underneath. |
| USB plug | `usb_plug.stl` | 20 × 20 × 20 | Off-white | Closes the USB-C hole through the right gable window. |

Every part fits a 220 × 220 mm bed with a 5 mm margin. The feeder measures about 180 × 305 × 134 mm (W × D × H).

## Print settings

| Setting | Value |
| --- | --- |
| Material | PETG (lasts outdoors better than PLA) |
| Walls | 4 |
| Infill | 50 % or more |
| Layer height | 0.2 mm |
| Supports | None. Overhangs are 45° or less. The camera opening, the house cut-out behind it and the top of the box are short bridges (33 mm at most). The USB window is a teardrop, point up. |
| Orientation | As exported. |

## Other parts

| Item | Qty | Use |
| --- | --- | --- |
| Plexiglass pane, 26 × 26 × 2 mm | 1 | Camera window. |
| M3 × 50 pan or cap head screws | 4 | Base, box and lid, from below. |
| M3 × 12 pan or cap head screws | 6 | 2 base into house, 4 gussets into roof. |
| M3 × 20 countersunk screws | 4 | Perch onto tray posts. |
| M3 × 10 countersunk screws | 2 | Tray tabs into base, from below. |
| 2-pin connector (JST-PH or similar) | 1 | Solar cable, so the house lifts off. |
| Silicone sealant | 1 tube | Lid groove, pane, solar panel, cable holes. |
| Foam cord, 2 mm (optional) | 30 cm | Replaces the silicone in the lid groove. |
| Silica gel bags | 1 or 2, 1 g each | Inside the box, standing in the front left corner. Change them once or twice a year. |

The M3 screws cut their own thread in the 2.5 mm pilot holes. Fix the boards in the box with double-sided foam tape.

## Assembly order

For the electronics, see [docs/assembly.md](../docs/assembly.md).

1. Glue the plexiglass pane into the camera boss with silicone.
2. Screw the perch onto the tray posts (M3 × 20).
3. Slide the tray tabs into the base pockets. Drive the two M3 × 10 screws from below.
4. Put the electronics in the box. Battery at the back on the floor, ESP32-CAM on its riser behind the window.
5. Focus the camera for 15 to 20 cm before you close the box.
6. Pass the box cable through the box floor. Lay it in the pad groove, out to the back.
7. Put silicone or foam cord in the lid groove.
8. Put the box on the pad and the lid on the box. Drive the four M3 × 50 screws from below.
9. Glue the solar panel into the roof pocket. Pass its cable through the roof hole.
10. Put the back roof ridge over the front roof. Drive the four M3 × 12 roof screws through the gussets.
11. Connect the panel cable behind the box.
12. Put the house on the base 4 mm forward, then slide it back over the camera boss.
13. Drive the two M3 × 12 screws from under the base.
14. Push the USB plug through the right gable window into the USB-C hole.
15. Fix the tray with screws or zip ties, or hang the feeder by the two ridge board holes.

Turn the back of the feeder to the south. The panel then faces the sun, and the sun never shines into the lens.

| Task | How |
| --- | --- |
| Charge over USB-C | Pull the knob on the right gable. Plug the charger through the window. |
| Open the box | Pull out the USB plug first: its knob stops the house. Remove the two house screws from below. Slide the house 4 mm forward and lift it. Remove the four long screws. |

## Customise

Change the parameters at the top of `src/params.scad`, or override them with `-D`:

```sh
openscad -D 'roof_tilt=30' -o roof_back.stl src/roof_back.scad
```

Measure your parts with a caliper and update `params.scad`. The ESP32-CAM lens position is an estimate. Check `esp32cam_lens_x_offset` and `esp32cam_lens_height` on your board.

Run the tests after every change.

| Axis | Convention |
| --- | --- |
| Units | Millimetres. |
| Z | Up. z = 0 is the underside of the base and the tray. |
| Y | The camera looks along -Y. Front (perch) is -Y. Back (solar panel, south) is +Y. |
| X | +X is on your right, facing the feeder. The USB plug is on the +X gable. The ridge runs along X, at y = 0. |
| Origin | X = 0 and Y = 0 are the centre of the box footprint. |

## Export the STL files

You need OpenSCAD 2021.01 or newer.

```sh
3d-model/scripts/export-stl.sh            # writes 3d-model/stl/*.stl
3d-model/scripts/export-stl.sh /tmp/out   # writes to another folder
```

Set `OPENSCAD` to use another OpenSCAD binary.

Render a quick colour preview (needs a display, or a virtual one such as `xvfb-run`):

```sh
cd 3d-model
openscad -o /tmp/assembly.png --imgsize=1600,1200 --viewall --autocenter --camera=0,0,0,62,0,325,0 src/assembly.scad
```

The committed `preview.png` comes from Blender. See [Blender scene and web model](#blender-scene-and-web-model).

## Run the tests

```sh
3d-model/scripts/test.sh
```

The suite:

1. Runs the asserts in `tests/fit_checks.scad`.
2. Breaks one parameter at a time with `-D` and checks that the expected assert fails.
3. Exports every part. It fails on an error, a warning, an empty part, a part off the bed or a part too big.
4. Checks that `assembly.scad` evaluates without errors or warnings.

OpenSCAD exits with 0 even when an assert fails. The suite reads the OpenSCAD output instead.

In CI (Ubuntu):

```sh
sudo apt-get install -y openscad
3d-model/scripts/test.sh
```

## Blender scene and web model

The web app shows a 3D model built from the OpenSCAD sources. Run both steps again after you change `src/params.scad`.

1. Export every part in its assembled position:

   ```sh
   3d-model/blender/export-parts.sh
   ```

2. From the repository root, build the scene:

   ```sh
   blender -b -P 3d-model/blender/build_scene.py
   ```

The script writes these files:

| File | Content |
| --- | --- |
| `3d-model/blender/chirp-shot.blend` | The scene. |
| `web-app/public/models/chirp-shot.glb` | The model on the website. |
| `3d-model/preview.png` | The picture at the top of this README. |
| `web-app/public/images/sample-visit.jpg` | A rendered camera view, shown on the website as an example. |
