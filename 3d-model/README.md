# 3D model

Parametric OpenSCAD model of the chirp-shot bird feeder: a seed tray with a perch, and a
closed electronics box under a tilted solar roof. The camera looks through a plexiglass
window at the perch, 165 mm away.

![Assembly preview](preview.png)

## Folder layout

| Path | Content |
| --- | --- |
| `src/params.scad` | Every dimension, in mm. Edit this file to customise the model. |
| `src/helpers.scad` | Small shared geometry helpers. |
| `src/<part>.scad` | One file per printable part. Open one to see and export that part alone. |
| `src/assembly.scad` | Every part in place, for preview only. |
| `stl/` | One STL per printable part, ready to slice. |
| `tests/fit_checks.scad` | Asserts on the real constraints (fit, clearances, distances, bed size). |
| `scripts/export-stl.sh` | Regenerates every STL in `stl/`. |
| `scripts/test.sh` | Test suite. Exits non-zero on failure. |
| `scripts/parts.list` | The printable parts, one per line. Both scripts read it. |
| `blender/` | The Blender scene (`chirp-shot.blend`) and the script that builds it and exports the GLB used by the web app. |

## Parts

| Part | STL | Size in print orientation (X × Y × Z, mm) | Notes |
| --- | --- | --- | --- |
| Electronics box | `electronics_box.stl` | 110 × 64 × 38 | Inside 90 × 50 × 35, 3 mm walls. Camera window, PIR hole, USB-C hole, cable hole in the floor. |
| Box lid | `box_lid.stl` | 110 × 56 × 42.6 | Gasket groove underneath, two wedge rails on top carry the roof. |
| Roof | `roof.stl` | 160 × 160 × 6 | Pocket for the 115 × 115 mm solar panel. Tilted 25°. |
| Seed tray | `seed_tray.stl` | 140 × 205 × 15.5 | Base of the feeder. Deck for the box, seed area with drain holes, two fixing points. |
| Perch | `perch.stl` | 140 × 39.5 × 10 | Flat U frame. The bar is on the camera axis. |
| USB plug | `usb_plug.stl` | 24 × 12.5 × 5 | Closes the USB-C access hole. |

Every part fits a 220 × 220 mm bed with a 5 mm margin.

### What the design does

- The battery lies on the box floor, at the back, for a low centre of gravity. The charger
  (TP4056) and the booster (MT3608) lie on top of it. The ESP32-CAM stands against the front
  wall, behind the camera window. The PIR sensor sits next to it, its dome through the front
  wall, on the perch side.
- The plexiglass pane sits in a recess on the outside of the camera boss. Glue it in with
  silicone all around. A 45° visor above it keeps the rain off.
- The roof slopes down to the back. Turn the back of the feeder to the south: the solar panel
  faces the sun, and the camera faces north, so the sun never shines into the lens.
- The roof overhangs the box by at least 20 mm on every side.
- The solar panel cable goes through a hole in the roof, under the panel, then down behind the
  box. It goes under the tray, makes a drip loop, and comes up through the deck and the box
  floor.
- The two fixing points are in the seed tray. Each one is a screw hole between two zip-tie
  slots: screw the tray on a plank, or tie it to a railing.

## Printing

- Material: PETG. It lasts outdoors better than PLA.
- 4 walls (perimeters), 50 % infill or more, 0.2 mm layers.
- No supports. Print every STL as exported: it is already in print orientation.

## What else you need

| Item | Quantity | Use |
| --- | --- | --- |
| Plexiglass pane, 26 × 26 × 2 mm | 1 | Camera window. |
| M3 × 50 countersunk screws | 4 | From under the tray, through the box posts, into the lid. They clamp tray, box and lid together. |
| M3 × 10 countersunk screws | 4 | Roof onto the lid rails. The panel hides them. |
| M3 × 20 countersunk screws | 4 | Perch onto the tray. |
| Silicone sealant | 1 tube | Gasket bead in the lid groove, pane, solar panel, cable holes. |
| Foam cord, 2 mm (optional) | 30 cm | Instead of the silicone bead in the lid groove. |
| Silica gel bags | 1 or 2 | Inside the box. Change them once or twice a year. |

The M3 screws cut their own thread in the 2.5 mm pilot holes.

Fix the boards inside the box with double-sided foam tape.

## Assembly order

1. Glue the plexiglass pane into the camera boss with silicone.
2. Screw the perch onto the front blocks of the seed tray.
3. Put the electronics in the box. Focus the camera for 15 to 20 cm before you close the box.
4. Screw the roof onto the lid rails. Glue the solar panel into the roof pocket with silicone,
   with its cable through the roof hole.
5. Put a silicone bead or a foam cord in the lid groove.
6. Fix the seed tray where the feeder goes (fixing points).
7. Put the box on the deck, the lid on the box, and drive the four long screws from under the
   tray.

To open the box, remove the four long screws from under the tray. Lid and roof come off
together.

## Customising

All dimensions are named parameters at the top of `src/params.scad`. Change them there, or
override them on the command line with `-D`:

```sh
openscad -D 'roof_tilt=30' -D 'camera_to_perch=180' -o roof.stl src/roof.scad
```

Measure your components with a caliper when they arrive, and update the component sizes in
`params.scad`. The ESP32-CAM lens position is an estimate: check `esp32cam_lens_x_offset` and
`esp32cam_lens_height` on your board.

Run the tests after every change: they tell you if a component no longer fits, if the perch
leaves the 150 to 200 mm range, or if a part no longer fits the bed.

### Coordinate convention

- Units are millimetres.
- Z is up. z = 0 is the underside of the seed tray.
- The camera looks along -Y. Front means -Y (the perch side). Back means +Y.
- X = 0 and Y = 0 are the centre of the electronics box footprint.
- +X is on your right when you stand in front of the feeder.

## Exporting the STL files

You need OpenSCAD 2021.01 or newer.

```sh
3d-model/scripts/export-stl.sh            # writes 3d-model/stl/*.stl
3d-model/scripts/export-stl.sh /tmp/out   # writes to another folder
```

Set `OPENSCAD` to use another OpenSCAD binary.

To render the preview image (this needs a display or a virtual one such as `xvfb-run`):

```sh
cd 3d-model
openscad -o preview.png --imgsize=1200,900 --camera=0,-75,40,58,0,325,600 src/assembly.scad
```

## Running the tests

```sh
3d-model/scripts/test.sh
```

The suite does four things:

1. It runs `tests/fit_checks.scad`. The asserts check that every component fits inside the box
   with clearance, the battery is at the bottom, the walls are at least 3 mm thick, the roof
   covers the panel and overhangs the box by 20 mm or more, the perch is 150 to 200 mm from the
   camera and on its axis, and every part fits the print bed.
2. It breaks one parameter at a time with `-D` and checks that the expected assert fails.
   This proves the asserts can fail.
3. It exports every part to a temporary folder. It fails if an export fails, reports a
   warning, is empty, or does not fit the print bed.
4. It checks that `assembly.scad` evaluates without errors or warnings.

OpenSCAD exits with 0 even when an assert fails, so the suite reads the OpenSCAD output.

In CI (Ubuntu), install OpenSCAD and run the suite:

```sh
sudo apt-get install -y openscad
3d-model/scripts/test.sh
```

## Blender scene and web model

The web app shows the feeder in 3D. That model comes from the OpenSCAD sources, so it always matches the printable parts.

1. Export every part in its assembled position:

   ```sh
   3d-model/blender/export-parts.sh
   ```

2. Build the scene and export the model. From the repository root:

   ```sh
   blender -b -P 3d-model/blender/build_scene.py
   ```

   The script imports the parts, adds materials and a handful of seeds, then writes
   `3d-model/blender/chirp-shot.blend` and `web-app/public/models/chirp-shot.glb`.

Run both steps again after you change `src/params.scad`.
