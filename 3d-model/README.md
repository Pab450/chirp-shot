# 3D model

Parametric OpenSCAD model of the feeder: a Falu-red cottage on a stone plinth, a sealed electronics box inside it, a seed trough and a perch in front. The camera looks out of the round front window at the perch, 200 mm away.

![The feeder, with a blue tit on the perch](preview.png)

![Exploded view](../web-app/public/images/assembly/exploded.jpg)

Every part is built from the real sizes of the bought parts. Every part has its own place, held by a slide or a clip: no glue, no tape. The only tool is a Phillips screwdriver, for 8 screws. The step-by-step assembly, with one picture per step, is in [docs/assembly.md](../docs/assembly.md).

## Parts to print

PETG, 0.4 mm nozzle, 0.2 mm layers, 4 walls, 40 % gyroid infill, **no support**. Times and weights come from PrusaSlicer 2.9 with [`scripts/petg.ini`](scripts/petg.ini) (a current 220 × 220 mm printer, PETG flow capped at 12 mm³/s). An older printer takes about twice as long.

| Part | STL | Qty | Orientation | Time | PETG |
| --- | --- | --- | --- | --- | --- |
| Test piece for the clips and clearances: **print it first** | `test_coupon.stl` | 1 | As laid out | 41 min | 10 g |
| Sealed box for the electronics | `electronics_box.stl` | 1 | Upright, floor on the bed | 5 h 00 | 99 g |
| Lid with gasket groove, holding fingers, silica rails | `box_lid.stl` | 1 | Upside down, top on the bed | 1 h 48 | 33 g |
| Tilting ESP32-CAM support | `camera_cradle.stl` | 1 | Back of the board on the bed | 12 min | 3 g |
| Holds the AM312 and presses its O-ring | `pir_cup.stl` | 1 | Front face on the bed | 5 min | 1 g |
| Bayonet ring of the camera window | `window_ring.stl` | 1 | Flange on the bed | 19 min | 5 g |
| Bayonet plug of the USB-C access | `usb_plug.stl` | 1 | Knob on the bed | 24 min | 6 g |
| Stone plinth, box seat, fixing ears | `base.stl` | 1 | Bottom on the bed | 6 h 20 | 113 g |
| Falu-red shell over the box | `house.stl` | 1 | Upright, as assembled | 9 h 53 | 150 g |
| Short front slope | `roof_front.stl` | 1 | Flat, underside on the bed | 1 h 52 | 38 g |
| South slope with the solar panel pocket | `roof_back.stl` | 1 | Flat, underside on the bed | 4 h 17 | 84 g |
| Bar that holds the lower edge of the panel | `panel_lock.stl` | 1 | Flat | 6 min | 2 g |
| Seed trough and its two beams | `seed_tray.stl` | 1 | Flat, floor on the bed | 2 h 43 | 54 g |
| Perch and its two clip arms | `perch.stl` | 1 | Flat, bar underside on the bed | 46 min | 15 g |
| **Feeder total** (without the test piece) | | | | **33 h 46** | **602 g** |

Every part fits in 200 × 200 × 200 mm. The largest is the back roof slope, 172 × 142 mm. Every wall is 2.4 mm or more. Every overhang is 45 degrees or less, or shorter than 3 mm (lips, lugs, the proud part of the window boss). Horizontal holes are teardrops; wide openings have flat tops that print as short bridges.

The assembled feeder weighs about 760 g with its electronics, and measures 172 × 325 × 151 mm (W × D × H).

## Bought parts held by the model

| Part | Place | Held by |
| --- | --- | --- |
| ESP32-CAM | Upright behind the window, antenna up | Slides down two rails of the camera support and clicks under two bumps. The support clips on two posts and tilts from -10 to +10 degrees, one click every 5 degrees. The tilt axis goes through the front of the lens: the lens stays at the window. |
| AM312 | Front wall, right of the window, at camera height | Slides sideways into its cup. The cup slides down two leaning guides that press the O-ring around the dome. A lid finger holds the cup down. |
| 18650 in its holder | Floor, at the back: the heaviest part stays low | A pocket on the floor, with gaps for the wires. Two lid fingers hold it down. |
| TP4056 | Back wall, right, above the battery | Slides down two card guides. Its USB-C socket faces the bore of the right wall. A lid finger holds it down. |
| MT3608 | Back wall, left, above the battery | Slides down two card guides. A lid finger holds it down. |
| Two Wago 221-412 | Floor, front left | A holder, openings towards the camera. |
| Silica gel sachet | Under the lid | Slides between two rails: lift the lid to change it. |
| Solar panel | Back roof slope | Upper edge under a lip, lower edge under a lock bar that clicks into five posts. |
| PG7 cable gland | Floor of the box | Its nut. The cable makes its drip loop in a pocket of the base, over a drain. |

## Seals

| Joint | Seal | Squeeze |
| --- | --- | --- |
| Lid | 2 mm silicone or EPDM foam cord in a 2.6 × 1.5 mm groove; the lid rests flat on the land | 25 % |
| Camera window | Bottle disc on a 26 × 2 mm O-ring, bayonet ring | 25 % |
| Motion sensor | 9 × 2 mm O-ring around the dome, pressed by the cup | 25 % |
| USB-C access | 17 × 2 mm O-ring in the face of the bayonet plug | 25 % |
| Solar cable | PG7 cable gland, from below | |

Drip grooves run under every eave and both rakes. The roof extends 22 mm or more past every wall (35 mm at the back, where the panel needs the length). The panel cable enters near the ridge, through a raised collar, and channels under the panel lead water to the eave. Read [docs/waterproofing.md](../docs/waterproofing.md).

## Camera and framing

The OV2640 sensor has a 3.59 × 2.684 mm image area, 4:3. The stock lens is sold as "66 degrees". The sellers do not say which angle; the model takes it as the diagonal, the worst case for framing:

| Value | Calculation | Result |
| --- | --- | --- |
| Horizontal field | 2 × atan(tan 33° × 4/5) | 54.9° |
| Vertical field | 2 × atan(tan 33° × 3/5) | 42.6° |
| Focal length | 1.795 mm / tan 27.45° | 3.46 mm |
| Frame at the perch, 200 mm | 2 × 200 × tan 27.45°, 2 × 200 × tan 21.3° | 208 × 156 mm |

- The perch sits 200 mm from the lens: inside the 150 to 200 mm focus range. The depth of field is about ±3 to 7 cm, so the seed trough sits right behind the perch: a bird that eats is sharp too.
- The camera axis points 28 mm above the perch: the head of a perched bird is its closest part, so it needs the most room. The perch is 123 mm long: a bird facing the camera at the very end of it stays in the middle 90 % of the frame.
- Every 4:3 frame size of the OV2640 scales the full sensor: the firmware uses UXGA (1600 × 1200), the field does not change.

The Blender script projects every vertex of a 15 cm bird into this camera, and every vertex of the roof:

| Pose of the 15 cm bird | Nearest edge of the picture |
| --- | --- |
| Facing the camera, middle of the perch | 6.2 % |
| Facing the camera, end of the perch | 5.7 % |
| Three-quarter | 8.1 % |
| Profile | 10.9 % |
| Roof | Lowest point 51° above the lens axis. Top of the view 36°, even if "66 degrees" is the horizontal field and the camera is tilted 10 degrees up. |

| Facing | End of the perch | Three-quarter | Profile |
| --- | --- | --- | --- |
| ![15 cm bird facing the camera](renders/camera-front.png) | ![At the end of the perch](renders/camera-perch-end.png) | ![Three-quarter](renders/camera-three-quarter.png) | ![Profile](renders/camera-profile.png) |

The window aperture and the window O-ring (26 mm inside) clear the field of view at every tilt: no dark corners.

## Wind and hanging

- No chimney, no ridge board: nothing catches the wind that does not need to.
- **Fixed:** two ears at the back of the base take 2 screws (5 mm holes) or 2 zip ties. Two points stop the feeder from turning.
- **Hung:** two holes in the ridge cap of the back slope take a cord. They sit above the centre of gravity with 30 g of seeds ([`scripts/mass_properties.py`](scripts/mass_properties.py)):

| Seeds | Total mass | Centre of gravity (y, z) | Tilt when hung |
| --- | --- | --- | --- |
| 0 g | 761 g | 25.7, 56.3 mm | 4.8° |
| 30 g | 791 g | 18.8, 54.5 mm | 0.6° |
| 60 g | 821 g | 12.5, 52.8 mm | 3.5° |

The camera support corrects up to 10 degrees.

## Clearances and clips

All in [`src/params.scad`](src/params.scad), section 2. Print the test piece first; change these values if a joint is too tight or too loose.

| Fit | Per side | Used for |
| --- | --- | --- |
| `fit_press` | 0.1 mm | |
| `fit_snug` | 0.2 mm | Board in the camera support, PIR board in its cup |
| `fit_slide` | 0.3 mm | Card guides, dovetails, pins, bayonets, trough tongues |
| `fit_loose` | 0.5 mm | Battery pocket, sachet rails |

Every clip is checked with the cantilever formula y = 0.67 × ε × L² / t against the strain PETG allows: 2.5 % for a clip that snaps once, 1.5 % for a clip you open again and again. Every flexing beam bends in the plane of the layers, never across them.

| Clip | Strain |
| --- | --- |
| Camera support click | 0.25 % |
| Camera support pins | 0.7 % |
| Perch tongues | 1.2 % |
| Panel lock tongue | 1.0 % |
| Trough beams | 0.9 % |
| Camera board click | 0.1 % |

Screws: M3 × 12 thread-forming screws in 2.4 mm pilot holes (0.8 × d), at least 6 mm of thread (2 × d).

## Component sizes

The first section of [`src/params.scad`](src/params.scad) holds every size. Measure your parts with calipers and change it: suppliers change their boards. Sources checked in November 2026:

| Part | Model value | Market range | Sources |
| --- | --- | --- | --- |
| ESP32-CAM board | 27 × 40.5 × 1.6 mm | 40.0 to 40.5 mm long | [Handsontec drawing](https://www.handsontec.com/dataspecs/module/ESP32-CAM.pdf), [AZ-Delivery datasheet](https://cdn.shopify.com/s/files/1/1509/1638/files/ESP32-Cam_datasheet.pdf), [DFRobot](https://wiki.dfrobot.com/dfr0602/) |
| ESP32-CAM headers | 2 × 8 pins, rows 22.86 mm apart, 8.5 mm long | | [KiCad footprints](https://github.com/accelerando-consulting/Kicad-Libraries) |
| ESP32-CAM lens | centre 10.9 mm from the microSD end, front 10.5 mm above the board | 7 to 12 mm above the board | footprint and photos: measure yours |
| OV2640 | 3.59 × 2.684 mm, 1600 × 1200 | | [OV2640 datasheet](https://files.waveshare.com/wiki/common/OV2640DS_en.pdf), [esp32-camera driver](https://github.com/espressif/esp32-camera/blob/master/sensors/ov2640.c) |
| AM312 | board 10 × 8 mm, dome 10 mm | dome 10 to 12 mm | [Senba datasheet](https://mikrocontroller.net/attachment/451086/AM312_PIR_Sensor_Senba.pdf), resellers |
| 18650 holder | 77 × 21 × 19 mm | 74.5 to 77.9 × 20.7 to 21.5 × 17.7 to 21.5 mm | [SparkFun](https://www.sparkfun.com/battery-holder-1x18650-wire-leads.html), [NKON](https://www.nkon.nl/novat/1x-18650-batterijhouder-met-klemmen-en-losse-draden.html) |
| Samsung 25R | Ø 18.4 × 65 mm, 45 g | | [18650 Battery Store](https://www.18650batterystore.com/products/samsung-25r-18650) |
| TP4056 USB-C | 28 × 17.3 mm | 26, 28 or 29 mm | [AZ-Delivery datasheet](https://cdn.shopify.com/s/files/1/1509/1638/files/TP4056-TypeC_datasheet.pdf), [Makers Electronics](https://makerselectronics.com/product/tp4056-type-c-lithium-charging-module/) |
| USB-C socket and cable plug | socket 8.94 × 3.26 mm, plug body up to 12.85 × 7 mm | | [USB Type-C specification 1.3](https://e2e.ti.com/cfs-file/__key/communityserver-discussions-components-files/138/USB-Type_2D00_C-Specification-Release-1.3.pdf) |
| MT3608 | 37 × 17 mm, 7 mm high | 30 to 37 mm long | [ProtoSupplies](https://protosupplies.com/product/mt3608-mini-adjustable-dc-dc-boost-module/) |
| Solar panel | 115 × 115 × 2.8 mm, 58 g | | [Amazon listing](https://www.amazon.fr/dp/B09HPWGGYN) |
| Wago 221-412 | 18.6 × 13.1 × 8.3 mm | | [WAGO datasheet](https://static6.arrow.com/aropdfconversion/4b9ac4b41a536d0a3e3258c05c1d21a50fcd9bdd/wago221412en.pdf) |
| PETG | modulus 2000 MPa, 1.27 g/cm³, glass transition 81 °C | | [Polymaker PETG datasheet](https://wiki.polymaker.com/polymaker-products/more-about-our-products/documents/technical-data-sheets/petg-pet/polylite-tm-petg) |
| Thread-forming screws | pilot 0.8 × d | | [EJOT DELTA PT](https://www.bulten.com/media/b5eby1nc/deltapt-version-250422.pdf) |
| Solar tilt at 45 to 48° N | best all year 36°, best in winter 60 to 70° | | [PVGIS](https://re.jrc.ec.europa.eu/api/v5_2/PVcalc) |

The back slope is tilted 40°: a compromise between the summer and the winter sun, and a lower roof.

## What the tests check

`scripts/test.sh` runs all of it. CI runs it on every push.

1. **Rules** ([`tests/fit_checks.scad`](tests/fit_checks.scad)): every wall is 2.4 mm or more; the perch is in the focus range; a 15 cm bird fits the frame; the roof stays out of the picture; the window O-ring stays out of the field; the four seals are squeezed 15 to 30 %; every clip stays under its strain limit and still holds; every screw bites 2 × d; the roof extends 20 mm past every wall and clears the lid screws; the drain holes stop millet; the house slide clears the tenons.
2. **Each rule can fail:** 14 broken parameters, one at a time, each caught by the expected rule.
3. **Collisions** ([`scripts/collisions.sh`](scripts/collisions.sh)): OpenSCAD renders the intersection of every pair of neighbouring parts, printed and bought, in their assembled place. The camera support and the ESP32-CAM are checked at every tilt step. The house is checked while it drops on 8 mm forward and while it slides back. A USB-C cable plug body is checked through the access. A control pair (the battery pushed into the wall) must collide.
4. **Print:** every part exports without error or warning, lies on the bed and fits in 200 × 200 × 200 mm. The committed STL files match the sources.
5. **Hanging:** the feeder hangs within 5 degrees from an empty to a full trough.
6. **Framing:** the Blender script fails if the 15 cm bird leaves the frame in any of its four poses, or if the roof comes into the view.

## Files

| Path | Content |
| --- | --- |
| `src/params.scad` | Every dimension, in mm. Section 1: the bought parts. |
| `src/<part>.scad` | One printable part. `<part>()` is the print orientation, `<part>_in_place()` the assembled position. |
| `src/components.scad` | The bought parts as envelopes, for the checks and the renders. |
| `src/joints.scad` | Joint shapes shared by two parts, so both sides always match. |
| `src/assembly.scad` | All parts in place. `-D explode=40` gives an exploded view. |
| `stl/` | One STL per part, ready to slice. |
| `tests/fit_checks.scad`, `tests/collisions.scad` | The rules and the collision pairs. |
| `scripts/` | Export, tests, collisions, print table, centre of gravity, slicer settings. |
| `print-table.json` | Slicer times and weights, read by the centre-of-gravity script. |
| `renders/` | Camera views with a 15 cm bird. |
| `blender/` | Blender scene and its build script. |

## Customise

Change the parameters in `src/params.scad`, or override them with `-D`:

```sh
openscad -D 'camera_to_perch=180' -o stl/perch.stl src/perch.scad
```

Then run the tests and export again. Most sizes follow: the box grows around the components, the house around the box, the roof around the house and the panel.

| Axis | Convention |
| --- | --- |
| Units | Millimetres. |
| Z | Up. z = 0 is the ground: the underside of the base and of the trough. |
| Y | The camera looks along -Y. Front (perch) is -Y. Back (solar panel, south) is +Y. y = 0 is the inner face of the front wall of the box. |
| X | +X is on your right, facing the feeder. The USB plug is on the +X gable. x = 0 is the camera axis. |

## Export, test, slice

You need OpenSCAD 2024 or newer (the collision checks use the manifold backend), Python 3, and PrusaSlicer for the print table.

```sh
3d-model/scripts/export-stl.sh        # writes 3d-model/stl/*.stl
3d-model/scripts/test.sh              # every check above
3d-model/scripts/print_table.py       # slices every part, writes print-table.json and the table
```

Set `OPENSCAD` to use another OpenSCAD binary, `PRUSA_SLICER` to use another PrusaSlicer.

## Blender scene and web model

The web app shows a 3D model built from the OpenSCAD sources. Run both steps again after you change `src/params.scad`.

1. Export every part, printed and bought, in its assembled position:

   ```sh
   3d-model/blender/export-parts.sh
   ```

2. From the repository root, build the scene, check the framing and render:

   ```sh
   blender -b -P 3d-model/blender/build_scene.py
   ```

| File | Content |
| --- | --- |
| `3d-model/blender/chirp-shot.blend` | The scene. |
| `web-app/public/models/chirp-shot.glb` | The model on the website. |
| `3d-model/preview.png` | The picture at the top of this README. |
| `3d-model/renders/camera-*.png` | What the feeder camera sees, with a 15 cm bird. |
| `web-app/public/images/sample-visit.jpg` | What the feeder camera sees, with a 12 cm blue tit, shown on the website. |
| `web-app/public/images/assembly/*.jpg` | Exploded view and one picture per assembly step, shown in the docs. |

On the website, the [parts explorer](https://pab450.github.io/chirp-shot/explore) opens this model: open the feeder, cut it in half, hide a part, tap a part to read what it does. The web model carries each part's assembly direction as glTF extras.
