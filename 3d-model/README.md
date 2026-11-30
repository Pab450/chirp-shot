# 3D model

Parametric OpenSCAD model of the chirp-shot bird feeder: a little red Scandinavian cottage on
a stone base, with a wooden seed tray around its front and a round perch. The camera looks out
of the front window of the house at the perch, 165 mm away. The long back slope of the
saltbox roof carries the solar panel and faces south.

![Assembly preview](preview.png)

## Folder layout

| Path | Content |
| --- | --- |
| `src/params.scad` | Every dimension, in mm. Edit this file to customise the model. |
| `src/helpers.scad` | Small shared geometry helpers. |
| `src/<part>.scad` | One file per printable part. Open one to see and export that part alone. Each file also has a `<part>_in_place()` module that puts the part in its assembled position. |
| `src/assembly.scad` | Every part in place, in colour, for preview only. |
| `stl/` | One STL per printable part, ready to slice. |
| `tests/fit_checks.scad` | Asserts on the real constraints (fit, clearances, distances, bed size). |
| `scripts/export-stl.sh` | Regenerates every STL in `stl/`. |
| `scripts/test.sh` | Test suite. Exits non-zero on failure. |
| `scripts/parts.list` | The printable parts, one per line. Both scripts read it. |
| `blender/` | The Blender scene (`chirp-shot.blend`) and the script that builds it and exports the GLB used by the web app. |

## The design

- **House.** A saltbox cottage: both roof slopes have the same 35° pitch, the back slope is
  longer. Vertical board-and-batten cladding, corner boards and a skirt. The walls hide the
  electronics box.
- **Front window.** The camera boss of the box goes through the front wall of the house. The
  plexiglass pane is flush with the facade, in a framed window with a sill. The PIR sensor
  looks out of the round window on its right. The round window on its left is decoration.
- **Roof.** Two halves. The back half carries the solar panel and the ridge board. The ridge
  board covers the joint with the front half and has two holes for a hanging cord. The front
  half carries a small chimney.
- **Base.** A stone plinth under the house. The box stands on a hidden pad in the middle, which
  puts the camera at 43.5 mm, in the middle of the facade.
- **Seed tray.** It wraps the front and the front corners of the house, with a lip all around.
  The floor looks like a deck: the drain holes sit in the gaps between the planks.
- **Perch.** A round bar on the camera axis, on two posts in the front corners of the tray.

## Parts

| Part | STL | Size in print orientation (X × Y × Z, mm) | Colour | Notes |
| --- | --- | --- | --- | --- |
| Base | `base.stl` | 132 × 118.8 × 22 | Stone grey | Plinth with the box pad, counterbored screw holes underneath, cable groove on the pad, two pockets for the tray tabs. |
| House | `house.stl` | 131 × 119.8 × 94 | Falu red | Hollow shell, 3 mm walls. Printed upright. Four gussets inside take the roof screws. |
| Roof, back half | `roof_back.stl` | 176 × 146.7 × 22 | Charcoal | Pocket for the 115 × 115 mm solar panel, ridge board, cable hole under the panel. |
| Roof, front half | `roof_front.stl` | 176 × 70.9 × 31.3 | Charcoal | Short slope and chimney. |
| Electronics box | `electronics_box.stl` | 110 × 59.5 × 38 | Any (hidden) | Inside 90 × 50 × 35, 3 mm walls. Camera boss with the pane recess, PIR hole, USB-C hole, cable hole in the floor, riser under the ESP32-CAM. |
| Box lid | `box_lid.stl` | 110 × 56 × 12.5 | Any (hidden) | Gasket groove underneath, screw bosses. |
| Seed tray | `seed_tray.stl` | 180 × 183 × 37.5 | Light wood | Drain holes, deck grooves, two fixing points, two perch posts, two tabs. |
| Perch | `perch.stl` | 176 × 35 × 12 | Walnut brown | Round bar with a 45° flat underneath, two arms. |
| USB plug | `usb_plug.stl` | 20 × 20 × 20 | Off-white | Closes the USB-C hole. Its knob sticks out of the round window on the right gable. |

Every part fits a 220 × 220 mm bed with a 5 mm margin. The whole feeder is about
180 mm wide, 305 mm deep (perch to back eave) and 134 mm high (top of the ridge board).

### What the design does

- The battery lies on the box floor, at the back, for a low centre of gravity. The charger
  (TP4056) and the booster (MT3608) lie on top of it. The ESP32-CAM stands against the front
  wall, behind the camera window, on a 5 mm riser. The PIR sensor sits next to it, its dome
  through the front wall, on the perch side.
- The plexiglass pane sits in a recess on the outside of the camera boss. Glue it in with
  silicone all around. The front eave of the roof keeps the rain off. It stays out of the
  camera view.
- The roof slopes down to the back. Turn the back of the feeder to the south: the solar panel
  faces the sun, and the camera faces north, so the sun never shines into the lens.
- The roof overhangs the house walls by at least 20 mm on every side.
- The solar panel cable goes through a hole in the roof, under the panel, into the house,
  behind the box. It runs in the groove on the pad, under the box, and goes up through the
  cable hole in the box floor. Water cannot run into the box: the cable enters from below.
- The two fixing points are in the seed tray. Each one is a screw hole between two zip-tie
  slots: screw the tray on a plank, or tie it to a railing. To hang the feeder instead, pass
  a cord through the two holes in the ridge board.
- No part needs supports. The overhangs are 45° or less: the roof halves print flat, so the
  ridge board and the chimney lean by 35°. The window and port holes in the house walls are
  short bridges (3 mm deep).

## Printing

- Material: PETG. It lasts outdoors better than PLA.
- 4 walls (perimeters), 50 % infill or more, 0.2 mm layers.
- No supports. Print every STL as exported: it is already in print orientation.

## What else you need

| Item | Quantity | Use |
| --- | --- | --- |
| Plexiglass pane, 26 × 26 × 2 mm | 1 | Camera window. |
| M3 × 50 pan or cap head screws | 4 | From under the base, through the pad and the box posts, into the lid. They clamp base, box and lid together. |
| M3 × 12 pan or cap head screws | 6 | 2 from under the base into the house. 4 from inside the house, through the gussets, into the roof halves. |
| M3 × 20 countersunk screws | 4 | Perch onto the tray posts. |
| M3 × 10 countersunk screws | 2 | Tray tabs into the base, from below. |
| 2-pin connector (JST-PH or similar) | 1 | On the solar panel cable, inside the house: you can lift the house off without cutting the cable. |
| Silicone sealant | 1 tube | Gasket bead in the lid groove, pane, solar panel, cable holes. |
| Foam cord, 2 mm (optional) | 30 cm | Instead of the silicone bead in the lid groove. |
| Silica gel bags | 1 or 2 | Inside the box. Change them once or twice a year. |

The M3 screws cut their own thread in the 2.5 mm pilot holes.

Fix the boards inside the box with double-sided foam tape.

## Assembly order

1. Glue the plexiglass pane into the camera boss with silicone.
2. Screw the perch onto the posts of the seed tray.
3. Slide the two tabs of the tray into the pockets under the front of the base. Drive the two
   M3 × 10 screws from below.
4. Put the electronics in the box. Focus the camera for 15 to 20 cm before you close the box.
5. Put the box cable (box side of the connector) through the box floor and lay it in the
   groove on the pad, out to the back of the pad.
6. Put a silicone bead or a foam cord in the lid groove. Put the box on the pad, the lid on the
   box, and drive the four M3 × 50 screws from under the base.
7. Glue the solar panel into the roof pocket with silicone, with its cable through the roof hole.
8. Put the two roof halves on the house: the ridge board of the back half goes over the front
   half. Turn the house over and drive the four M3 × 12 roof screws from inside, through the
   gussets.
9. Connect the panel cable behind the box.
10. Put the house on the base 4 mm in front of its place, lower it, and slide it back: the
    camera boss goes into the front window. Drive the two M3 × 12 screws from under the base.
11. Push the USB plug through the round window on the right gable into the USB-C hole.
12. Fix the seed tray where the feeder goes (fixing points), or hang it from the ridge board.

To charge from USB-C, pull the knob on the right gable and plug the charger through the round
window. To open the box, remove the two house screws from under the base, slide the house
forward 4 mm and lift it off with its roof. Then remove the four long screws from under the
base to free the lid.

## Customising

All dimensions are named parameters at the top of `src/params.scad`. Change them there, or
override them on the command line with `-D`:

```sh
openscad -D 'roof_tilt=30' -o roof_back.stl src/roof_back.scad
```

Measure your components with a caliper when they arrive, and update the component sizes in
`params.scad`. The ESP32-CAM lens position is an estimate: check `esp32cam_lens_x_offset` and
`esp32cam_lens_height` on your board.

Run the tests after every change: they tell you if a component no longer fits, if the perch
leaves the 150 to 200 mm range, or if a part no longer fits the bed.

### Coordinate convention

- Units are millimetres.
- Z is up. z = 0 is the ground: the underside of the base and of the seed tray.
- The camera looks along -Y. Front means -Y (the perch side). Back means +Y (the solar panel
  side, turn it to the south).
- X = 0 and Y = 0 are the centre of the electronics box footprint.
- +X is on your right when you stand in front of the feeder. The USB plug is on the +X gable.
- The ridge of the roof runs along X, at y = 0.

## Exporting the STL files

You need OpenSCAD 2021.01 or newer.

```sh
3d-model/scripts/export-stl.sh            # writes 3d-model/stl/*.stl
3d-model/scripts/export-stl.sh /tmp/out   # writes to another folder
```

Set `OPENSCAD` to use another OpenSCAD binary.

For a quick colour check of the assembly in OpenSCAD (this needs a display or a virtual one such as `xvfb-run`):

```sh
cd 3d-model
openscad -o /tmp/assembly.png --imgsize=1600,1200 --viewall --autocenter --camera=0,0,0,62,0,325,0 src/assembly.scad
```

The committed `preview.png` is the Blender render, see [Blender scene and web model](#blender-scene-and-web-model).

## Running the tests

```sh
3d-model/scripts/test.sh
```

The suite does four things:

1. It runs `tests/fit_checks.scad`. The asserts check that every component fits inside the box
   with clearance, the battery is at the bottom, the walls are at least 3 mm thick, the house
   clears the box, the roof tilt is 25 to 35 degrees, the roof covers the panel and overhangs
   the house by 20 mm or more, the front eave stays out of the camera view, the perch is 150 to
   200 mm from the camera and on its axis, the screws bite enough, and every part fits the
   print bed.
2. It breaks one parameter at a time with `-D` and checks that the expected assert fails.
   This proves the asserts can fail.
3. It exports every part to a temporary folder. It fails if an export fails, reports a
   warning, is empty, does not lie on the bed (lowest point at z = 0), or does not fit the
   print bed.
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

   The script imports the parts, adds materials, seeds and a stylised blue tit, then writes:
   - `3d-model/blender/chirp-shot.blend`, the scene;
   - `web-app/public/models/chirp-shot.glb`, the model on the website;
   - `3d-model/preview.png`, the picture at the top of this README;
   - `web-app/public/images/sample-visit.jpg`, the camera's view used on the website as a rendered example.

Run both steps again after you change `src/params.scad`.
