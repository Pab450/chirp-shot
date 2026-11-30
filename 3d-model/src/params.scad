// chirp-shot bird feeder: every dimension of the model lives here.
//
// Units: millimetres. Angles: degrees.
//
// Coordinate convention (shared by every part and by assembly.scad):
//   - Z is up. z = 0 is the underside of the seed tray (the surface the feeder stands on).
//   - The camera looks along -Y. "Front" means -Y (towards the perch),
//     "back" means +Y (where the roof slopes down to and the solar panel faces).
//   - X = 0 and Y = 0 are the centre of the electronics box footprint.
//   - +X is on your right when you stand in front of the feeder, looking at the camera.
//
// Each part module draws its part in print orientation. Part-local origins:
//   - electronics box: box footprint centre, z = 0 at the outside of the box floor.
//   - box lid: lid footprint centre, z = 0 at the lid underside (gasket side).
//   - roof: plate centre, z = 0 at the roof underside.
//   - seed tray: same as the assembly (it is the base of the feeder).
//   - perch: perch bar centre, z = 0 at the underside of the perch.
//   - USB plug: plug centre, z = 0 at the outer face of the flange.
//
// Override any value from the command line, for example:
//   openscad -D 'roof_tilt=30' -o roof.stl src/roof.scad

// ---------------------------------------------------------------- rendering
$fa = 4;
$fs = 0.4;

// ------------------------------------------------------------------ printer
bed_size = [220, 220];       // printable area of the target printer
bed_margin = 5;              // keep this free on each side of a part for skirt or brim
printer_max_height = 200;

// --------------------------------------------------- general fit and screws
min_wall = 3;                // minimum wall for an outdoor PETG part
fit_clearance = 0.5;         // free gap around each component inside the box
m3_clearance_d = 3.4;        // M3 screw passes freely
m3_pilot_d = 2.5;            // M3 self-tapping screw bites into PETG
m3_countersink_d = 6.5;      // M3 countersunk head diameter

// ------------------------------------- components (notes section 4, measure them!)
// Sizes are [X, Y, Z] in the box, as each part is mounted.
// The ESP32-CAM stands on its long edge, camera against the front wall.
esp32cam_size = [39.8, 12, 27];
esp32cam_lens_x_offset = 0;      // lens centre from the board centre, along X
esp32cam_lens_height = 13.5;     // lens centre above the bottom edge of the board
camera_lens_d = 8;               // OV2640 lens barrel
camera_fov = 66;                 // OV2640 standard lens, diagonal field of view

battery_holder_size = [77, 21, 19];  // 18650 in its holder, lying along X
tp4056_size = [26, 17, 4];           // charger, USB-C port on its +X end
tp4056_usb_height = 2.5;             // USB-C port centre above the board underside
mt3608_size = [37, 16, 5];           // 5 V booster
pir_size = [10, 12, 10];             // AM312 inside the box (board and sensor body)
pir_dome_d = 10;

solar_panel_size = [115, 115, 2.8];

// ----------------------------------------------------------- electronics box
box_inner = [90, 50, 35];
box_wall = 3;
box_floor = 3;
box_corner_radius = 2;           // vertical outside edges
box_post_size = 8;               // square screw posts on the left and right walls
box_post_overlap = 1;            // post sinks this far into the wall to fuse with it

// Camera window: a plexiglass pane sits in a recess cut in a boss on the front wall.
window_pane_size = [26, 26, 2];  // [width, height, thickness] of the plexiglass pane
window_pane_clearance = 0.2;     // per side
window_opening = 20;             // square hole the camera looks through
window_boss_depth = 4;           // boss sticks out of the front wall this much
window_boss_margin = 3;          // boss material around the pane recess
window_visor_depth = 4;          // 45 degree rain visor above the boss

camera_x = 0;                    // camera axis position along X

pir_x = 30;                      // PIR dome centre along X
pir_above_camera = 7.5;          // PIR dome centre above the camera axis
pir_hole_clearance = 0.4;        // on the diameter

usb_hole_size = [13, 7.5];       // [along Y, along Z], fits a USB-C plug overmould
usb_hole_radius = 2;
tp4056_y = 2;                    // front edge of the charger board

cable_hole_d = 6;                // solar panel cable enters through the box floor
cable_hole_x = -35;

// ------------------------------------------------------------------ box lid
lid_thickness = 4.5;           // leaves 3 mm above the gasket groove
lid_corner_radius = 2;
gasket_groove_width = 2;         // silicone bead or 2 mm foam cord
gasket_groove_depth = 1.5;
lid_boss_d = 8;                  // screw bosses above the posts
lid_boss_height = 8;
lid_pilot_depth = 10;            // blind hole for the lid screws, from below

// Two wedge rails on the lid carry the tilted roof.
roof_tilt = 25;                  // roof slope, low edge at the back (faces south)
roof_rail_x = 30;                // rail centres at +/- this X
roof_rail_width = 10;
roof_rail_min_height = 12;       // rail height at the back edge of the lid
roof_screw_y = [-12, 12];        // roof screws on each rail, plan Y
rail_pilot_depth = 9;

// --------------------------------------------------------------------- roof
roof_size = [160, 160];
roof_thickness = 6;
roof_corner_radius = 6;
panel_clearance = 0.4;           // per side, around the solar panel
panel_pocket_depth = 2;          // less than the panel thickness: the panel stands proud
roof_cable_hole_d = 6;
roof_cable_hole = [-50, 48];     // roof-local [x, y], under the panel, behind the box

// ---------------------------------------------------------------- seed tray
tray_width = 140;
tray_length = 205;
tray_floor = 4;
tray_corner_radius = 6;
tray_rim_wall = 3;
tray_rear_margin = 3;            // deck behind the box
tray_divider_gap = 2;            // gap between the camera boss and the seed divider
drain_hole_d = 3;
drain_hole_spacing = 15;
perch_boss_size = [12, 18];      // [X, Y] blocks in the front corners of the tray
perch_screw_spacing = 9;
deck_cable_hole_d = 10;

fixing_hole_d = 4.5;             // wood screw or bolt
fixing_point_x = 45;             // two fixing points at +/- this X
fixing_point_offset = 22;        // in front of the seed divider
zip_slot_size = [8, 3];
zip_slot_offset = 7;             // slots on either side of the fixing hole, along Y
fixing_keepout = 12;             // no drain hole this close to a fixing point

// -------------------------------------------------------------------- perch
camera_to_perch = 165;           // lens to perch axis, notes ask for 150 to 200
perch_depth = 12;                // perch bar section, along Y
perch_height = 10;               // perch bar section, along Z (also the frame thickness)
perch_arm_width = 10;

// ---------------------------------------------------------------- USB plug
usb_plug_fit = 0.15;             // per side, stem in the USB hole
usb_plug_flange = 2.5;           // flange around the hole
usb_plug_flange_thickness = 2;
usb_plug_tab = 6;                // pull tab length

// ============================================================================
// Derived values. Do not edit below: change the parameters above.
// ============================================================================

function rail_height(y) =
    roof_rail_min_height + (box_outer[1] / 2 - y) * tan(roof_tilt);

box_outer = [box_inner[0] + 2 * box_wall,
             box_inner[1] + 2 * box_wall,
             box_floor + box_inner[2]];
box_inner_min = [-box_inner[0] / 2, -box_inner[1] / 2, box_floor];
box_inner_max = [ box_inner[0] / 2,  box_inner[1] / 2, box_floor + box_inner[2]];
box_post_centre_x = box_outer[0] / 2 + box_post_size / 2 - box_post_overlap;
box_post_centre_y = box_outer[1] / 2 - box_post_size / 2;
box_post_centres = [for (sx = [-1, 1], sy = [-1, 1])
                        [sx * box_post_centre_x, sy * box_post_centre_y]];
box_footprint_x = 2 * (box_post_centre_x + box_post_size / 2);

// Components, as [name, min corner, size] in box-local coordinates.
battery_holder_pos = [-battery_holder_size[0] / 2,
                      box_inner_max[1] - fit_clearance - battery_holder_size[1],
                      box_floor];
esp32cam_pos = [camera_x - esp32cam_lens_x_offset - esp32cam_size[0] / 2,
                box_inner_min[1] + fit_clearance,
                box_floor];
battery_top = battery_holder_pos[2] + battery_holder_size[2];
tp4056_pos = [box_inner_max[0] - fit_clearance - tp4056_size[0], tp4056_y, battery_top];
mt3608_pos = [box_inner_min[0] + fit_clearance, battery_holder_pos[1], battery_top];
camera_z_local = esp32cam_pos[2] + esp32cam_lens_height;
pir_z_local = camera_z_local + pir_above_camera;
pir_pos = [pir_x - pir_size[0] / 2,
           box_inner_min[1] + fit_clearance,
           pir_z_local - pir_size[2] / 2];
components = [
    ["battery holder", battery_holder_pos, battery_holder_size],
    ["ESP32-CAM", esp32cam_pos, esp32cam_size],
    ["TP4056", tp4056_pos, tp4056_size],
    ["MT3608", mt3608_pos, mt3608_size],
    ["AM312 PIR", pir_pos, pir_size]
];

// Camera window.
window_pocket = window_pane_size[0] + 2 * window_pane_clearance;
window_pocket_height = window_pane_size[1] + 2 * window_pane_clearance;
window_recess_depth = window_pane_size[2] + 0.2;
window_boss_width = window_pocket + 2 * window_boss_margin;
window_boss_top = camera_z_local + window_pocket_height / 2 + window_boss_margin;
box_front_y = -box_outer[1] / 2 - window_boss_depth - window_visor_depth;
camera_y = esp32cam_pos[1];      // the lens face touches the window side of the box

// USB-C access, on the right (+X) wall, centred on the charger port.
usb_hole_y = tp4056_pos[1] + tp4056_size[1] / 2;
usb_hole_z = tp4056_pos[2] + tp4056_usb_height;
usb_plug_flange_size = [usb_hole_size[0] + 2 * usb_plug_flange,
                        usb_hole_size[1] + 2 * usb_plug_flange];

// Cable hole in the box floor, in the gap between the ESP32-CAM and the battery.
cable_hole_y = (esp32cam_pos[1] + esp32cam_size[1] + battery_holder_pos[1]) / 2;

// Lid and roof.
lid_size = [box_footprint_x, box_outer[1]];
gasket_centreline = [box_inner[0] + box_wall, box_inner[1] + box_wall];
lid_screw_length = tray_floor + box_outer[2] + lid_pilot_depth - 2;
// The roof is tilted, so a screw at plan Y = y sits at y / cos(tilt) along the roof.
roof_screw_positions = [for (side = [-1, 1], y = roof_screw_y) [side * roof_rail_x, y / cos(roof_tilt)]];
panel_pocket = [solar_panel_size[0] + 2 * panel_clearance,
                solar_panel_size[1] + 2 * panel_clearance];

// Assembly heights (z = 0 under the seed tray).
box_z = tray_floor;
lid_z = box_z + box_outer[2];
lid_top_z = lid_z + lid_thickness;
camera_z = box_z + camera_z_local;
roof_origin = [0, 0, lid_top_z + rail_height(0)];   // centre of the roof underside

// Roof footprint seen from above.
roof_plan_half = [roof_size[0] / 2, roof_size[1] / 2 * cos(roof_tilt)];

// Seed tray, in assembly coordinates.
tray_rear_y = box_outer[1] / 2 + tray_rear_margin;
tray_front_y = tray_rear_y - tray_length;
tray_divider_y = -box_outer[1] / 2 - window_boss_depth - tray_divider_gap;   // rear face
tray_seed_min = [-tray_width / 2, tray_front_y];
tray_seed_max = [ tray_width / 2, tray_divider_y];
fixing_point_y = tray_divider_y - tray_rim_wall - fixing_point_offset;
fixing_points = [[-fixing_point_x, fixing_point_y], [fixing_point_x, fixing_point_y]];
perch_boss_centre = [tray_width / 2 - perch_boss_size[0] / 2,
                     tray_front_y + perch_boss_size[1] / 2];
perch_screw_positions = [for (side = [-1, 1], dy = [-1, 1])
    [side * perch_boss_centre[0], perch_boss_centre[1] + dy * perch_screw_spacing / 2]];

// Drain holes: a grid centred in the seed area, kept away from the rims,
// the fixing points and the perch blocks.
function centred_steps(low, high, step) =
    let (count = floor((high - low) / step))
    [for (i = [0 : count]) low + (high - low - count * step) / 2 + i * step];
function near_fixing_point(p) =
    len([for (f = fixing_points) if (norm(p - f) < fixing_keepout) 1]) > 0;
function in_perch_boss(p) =
    abs(p[0]) > perch_boss_centre[0] - perch_boss_size[0] / 2 - drain_hole_d
    && p[1] < perch_boss_centre[1] + perch_boss_size[1] / 2 + drain_hole_d;
drain_area_min = tray_seed_min + [1, 1] * (tray_rim_wall + drain_hole_d);
drain_area_max = tray_seed_max - [1, 1] * (tray_rim_wall + drain_hole_d);
drain_hole_positions = [
    for (x = centred_steps(drain_area_min[0], drain_area_max[0], drain_hole_spacing),
         y = centred_steps(drain_area_min[1], drain_area_max[1], drain_hole_spacing))
        let (p = [x, y]) if (!near_fixing_point(p) && !in_perch_boss(p)) p
];

// Perch: the bar axis is on the camera axis.
perch_y = camera_y - camera_to_perch;
perch_z = camera_z;
tray_rim_top_z = perch_z - perch_height / 2;   // the perch arms rest on the rims
perch_arm_length = perch_boss_centre[1] + perch_boss_size[1] / 2 - perch_y;
perch_size = [tray_width, perch_arm_length + perch_depth / 2, perch_height];

// Print footprints [X, Y, Z], in print orientation.
part_sizes = [
    ["electronics box", [box_footprint_x, box_outer[1] + window_boss_depth + window_visor_depth, box_outer[2]]],
    ["box lid", [lid_size[0], lid_size[1], lid_thickness + rail_height(-box_outer[1] / 2)]],
    ["roof", [roof_size[0], roof_size[1], roof_thickness]],
    ["seed tray", [tray_width, tray_length, tray_rim_top_z]],
    ["perch", perch_size],
    ["USB plug", [usb_plug_flange_size[0] + usb_plug_tab, usb_plug_flange_size[1], usb_plug_flange_thickness + box_wall]]
];
