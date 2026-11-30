// chirp-shot bird feeder: every dimension of the model lives here.
//
// The feeder is a small saltbox house on a stone-like base, with a seed tray that wraps the
// front of the house and a round perch in front of the tray. The camera looks out of the
// front window of the house at the perch. The long back slope of the roof carries the solar
// panel and faces south.
//
// Units: millimetres. Angles: degrees.
//
// Coordinate convention (shared by every part and by assembly.scad):
//   - Z is up. z = 0 is the ground: the underside of the base and of the seed tray.
//   - The camera looks along -Y. "Front" means -Y (towards the perch),
//     "back" means +Y (the long roof slope with the solar panel, turn it to the south).
//   - X = 0 and Y = 0 are the centre of the electronics box footprint.
//   - +X is on your right when you stand in front of the feeder, looking at the camera.
//   - The ridge of the roof runs along X.
//
// Each part file has two modules:
//   - <part>()          the part in print orientation, flat side on the bed at z = 0.
//   - <part>_in_place() the part in its assembled position (assembly.scad, Blender export).
//
// Override any value from the command line, for example:
//   openscad -D 'roof_tilt=30' -o roof_back.stl src/roof_back.scad

// ---------------------------------------------------------------- rendering
$fa = 4;
$fs = 0.4;

// ------------------------------------------------------------------ printer
bed_size = [220, 220];       // printable area of the target printer
bed_margin = 5;              // keep this free on each side of a part for skirt or brim
printer_max_height = 200;
max_overhang = 45;           // steepest overhang printed without support, from vertical

// --------------------------------------------------- general fit and screws
min_wall = 3;                // minimum wall for an outdoor PETG part
fit_clearance = 0.5;         // free gap around each component inside the box
m3_clearance_d = 3.4;        // M3 screw passes freely
m3_pilot_d = 2.5;            // M3 self-tapping screw bites into PETG
m3_countersink_d = 6.5;      // M3 countersunk head diameter
m3_head_d = 6.5;             // M3 pan or cap head, sits in a counterbore
min_screw_bite = 3;          // a self-tapping screw needs at least this much thread in PETG

// ------------------------------------- components (notes section 4, measure them!)
// Sizes are [X, Y, Z] in the box, as each part is mounted.
// The ESP32-CAM stands on its long edge, camera against the front wall, on a small riser.
esp32cam_size = [39.8, 12, 27];
esp32cam_lift = 5;               // riser under the ESP32-CAM: puts the window higher
esp32cam_lens_x_offset = 0;      // lens centre from the board centre, along X
esp32cam_lens_height = 13.5;     // lens centre above the bottom edge of the board
camera_lens_d = 8;               // OV2640 lens barrel
camera_fov = 66;                 // OV2640 standard lens, diagonal field of view

battery_holder_size = [77, 21, 19];  // 18650 in its holder, lying along X
tp4056_size = [26, 17, 4];           // charger, USB-C port on its +X end
wago_size = [20.2, 13.1, 8.1];       // Wago 221-412 lever connector
silica_sachet_size = [22, 6, 30];    // 1 g silica gel sachet, standing against the front wall
esp32cam_wire_room = 12;             // free depth behind the ESP32-CAM pins for soldered wires and their bend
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
// The boss goes through the front wall of the house, so the pane is flush with the facade.
window_pane_size = [26, 26, 2];  // [width, height, thickness] of the plexiglass pane
window_pane_clearance = 0.2;     // per side
window_opening = 20;             // square hole the camera looks through
window_boss_margin = 3;          // boss material around the pane recess
window_boss_radius = 2;          // rounded corners of the boss, seen from the front

camera_x = 0;                    // camera axis position along X

pir_x = 38;                      // PIR dome centre along X (right of the window)
pir_above_camera = 7.5;          // PIR dome centre above the camera axis
pir_hole_clearance = 0.4;        // on the diameter

usb_hole_size = [13, 7.5];       // [along Y, along Z], fits a USB-C plug overmould
usb_hole_radius = 2;
tp4056_y = 1;                    // front edge of the charger board

cable_hole_d = 6;                // solar panel cable enters through the box floor
cable_hole_x = -35;

// ------------------------------------------------------------------ box lid
lid_thickness = 4.5;             // leaves 3 mm above the gasket groove
lid_corner_radius = 2;
gasket_groove_width = 2;         // silicone bead or 2 mm foam cord
gasket_groove_depth = 1.5;
lid_boss_d = 8;                  // screw bosses above the posts
lid_boss_height = 8;
lid_pilot_depth = 10;            // blind hole for the lid screws, from below

// --------------------------------------------------------------------- base
// The base is the stone plinth under the house. The box stands on a pad in the middle,
// hidden by the house. The seed tray hooks under the front of the base.
base_height = 14;
base_ledge = 3;                  // the base sticks out this far around the house
base_corner_radius = 4;
base_chamfer = 2;                // 45 degree chamfer on the top edge
box_pad_height = 8;              // raises the box (and the camera) inside the house
box_screw_seat = 4;              // material between the screw head and the top of the pad
cable_groove_width = 7;          // groove in the pad top, from behind the box to the cable hole
cable_groove_depth = 5;
house_drain_d = 3;               // lets water out of the house, at the open end of the cable groove

// -------------------------------------------------------------------- house
// A hollow shell, open at the bottom, that drops over the box and carries the roof.
house_wall = 3;
house_width = 126;               // outside, along X
house_gap = 0.5;                 // between the front of the box and the front wall of the house
house_slide = 4;                 // the house goes on 4 mm in front of its place, then slides back
trim_depth = 1.2;                // battens, corner boards and skirt stand proud of the walls
batten_width = 2;
batten_spacing = 12;
corner_board_width = 7;
skirt_height = 5;
skirt_depth = 2;
window_frame_width = 5;          // white frame around the camera window
window_frame_depth = 2.5;
window_sill_depth = 5;           // the sill sticks out of the wall this much
window_sill_height = 3;
porthole_frame_width = 4;        // ring around the round windows
porthole_blind_depth = 1.5;      // decorative round windows are recesses, not holes
pir_porthole_cone = 30;          // the PIR hole widens towards the outside, half angle
usb_porthole_d = 24;             // round window on the right gable, gives access to the USB plug
house_screw_boss_d = 10;         // two bosses in the back corners, screwed from under the base
house_screw_boss_height = 14;
house_pilot_depth = 11;

// --------------------------------------------------------------------- roof
// Saltbox roof: both slopes have the same pitch, the back slope is longer and carries
// the solar panel. Two printed halves; the back half carries the ridge board.
roof_tilt = 35;                  // both slopes, from horizontal
roof_ridge_z = 108;              // height of the ridge, underside of the roof
ridge_y = 0;
roof_thickness = 8;
roof_edge_chamfer = 2;
roof_front_overhang = 22;        // eave past the front wall, measured in plan
roof_side_overhang = 25;         // rake past the gable walls
roof_back_overhang = 25;         // eave past the back wall, measured in plan
panel_clearance = 0.4;           // per side, around the solar panel
panel_pocket_depth = 2;          // less than the panel thickness: the panel stands proud
panel_ridge_margin = 8;          // roof between the ridge and the panel pocket, along the slope
panel_eave_margin = 6;
drip_groove = [2, 1.5];          // width and depth of the groove under each eave: rain drops off instead of running back under the roof
drip_groove_from_eave = 3;           // roof between the panel pocket and the eave, along the slope
ridge_fin_thickness = 10;        // ridge board, on the back half, covers the joint
ridge_fin_height = 16;           // above the top of the roof
ridge_fin_inset = 8;             // the ridge board stops short of the rakes
hang_hole_d = 5;                 // two holes in the ridge board for a hanging cord
hang_hole_x = 56;
hang_hole_below_top = 6.5;
chimney_size = [14, 14];         // plan [X, Y], on the front slope, printed with the front half
chimney_x = -40;
chimney_y = -17;                 // plan y of the chimney centre
chimney_top_z = 128;
chimney_cap = [2, 4];            // [overhang, thickness]; no overhang on the ridge side (print)
chimney_flue = [6, 4];           // [size, depth] of the dark square on top
roof_cable_hole_d = 6;
roof_cable_hole = [-35, 40];     // plan [x, y]: under the panel, inside the house, behind the box
roof_screw_x = 55.5;             // roof screws, from inside the house, into blind holes
roof_back_screw_y = 55;          // plan y of the two back screws
roof_front_screw_y = -14;        // plan y of the two front screws
roof_pilot_depth = 5;
roof_screw_length = 12;
lid_screw_length = 50;           // M3 x 50, from below through the pad and the box
house_screw_length = 12;         // M3 x 12, from below through the base into the house
gusset_depth = 9;                // blocks inside the gables, under the roof, take the roof screws
gusset_width = 12;
gusset_height = 11;
gusset_screw_seat = 8;           // the screw head sits in a counterbore, this far under the roof

// ---------------------------------------------------------------- seed tray
tray_width = 180;
tray_floor = 4;
tray_corner_radius = 14;
tray_rim_wall = 3;
tray_rim_top_z = 22;
tray_rim_chamfer = 1;            // both top edges of the lip
tray_wrap = 40;                  // the tray goes this far along the sides of the base
tray_notch_clearance = 0.3;
tray_tab_size = [20, 12];        // two tabs slide under the front of the base
tray_tab_x = 30;                 // at +/- this X
tray_tab_clearance = 0.3;
drain_hole_d = 2;                // small enough to keep millet seeds (about 2 mm) in the tray
drain_hole_spacing = 14;         // also the width of the deck planks: the holes sit in the gaps
deck_groove_width = 1.2;         // gaps between the deck planks, on top of the tray floor
deck_groove_depth = 0.8;
perch_post_size = [12, 14];      // [X, Y] posts in the front corners, carry the perch
perch_screw_spacing = 7;
perch_gap = 6;                   // between the perch bar and the front rim

fixing_hole_d = 4.5;             // wood screw or bolt
fixing_point_x = 50;             // two fixing points at +/- this X
fixing_point_y = -105;
zip_slot_size = [8, 3];
zip_slot_offset = 7;             // slots on either side of the fixing hole, along Y
fixing_keepout = 12;             // no drain hole this close to a fixing point

// -------------------------------------------------------------------- perch
camera_to_perch = 165;           // lens to perch axis, notes ask for 150 to 200
perch_d = 12;                    // round bar, 45 degree flat underneath for printing
perch_arm_height = 8;
perch_end_taper = 5;             // rounded ends of the bar

// ---------------------------------------------------------------- USB plug
usb_plug_fit = 0.15;             // per side, stem in the USB hole
usb_plug_flange_d = 20;
usb_plug_flange_thickness = 2;
usb_plug_knob_d = 10;
usb_plug_knob_protrusion = 2;    // the knob sticks out of the house wall this much

// ============================================================================
// Derived values. Do not edit below: change the parameters above.
// ============================================================================

// --------------------------------------------------------------- electronics box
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
                box_floor + esp32cam_lift];
battery_top = battery_holder_pos[2] + battery_holder_size[2];
tp4056_pos = [box_inner_max[0] - fit_clearance - tp4056_size[0], tp4056_y, battery_top];
mt3608_pos = [box_inner_min[0] + fit_clearance, battery_holder_pos[1], battery_top];
camera_z_local = esp32cam_pos[2] + esp32cam_lens_height;
pir_z_local = camera_z_local + pir_above_camera;
pir_pos = [pir_x - pir_size[0] / 2,
           box_inner_min[1] + fit_clearance,
           pir_z_local - pir_size[2] / 2];
// The two Wago connectors lie stacked under the PIR, the silica gel stands in the free front-left corner.
wago_pos = [box_inner_max[0] - fit_clearance - wago_size[0], box_inner_min[1] + fit_clearance, box_floor];
silica_pos = [box_inner_min[0] + fit_clearance, box_inner_min[1] + fit_clearance, box_floor + 1];
components = [
    ["battery holder", battery_holder_pos, battery_holder_size],
    ["ESP32-CAM", esp32cam_pos, esp32cam_size],
    // Kept free: the wires leave the ESP32-CAM pins towards the back.
    ["ESP32-CAM wires", esp32cam_pos + [0, esp32cam_size[1], 0], [esp32cam_size[0], esp32cam_wire_room, esp32cam_size[2]]],
    ["TP4056", tp4056_pos, tp4056_size],
    ["MT3608", mt3608_pos, mt3608_size],
    ["AM312 PIR", pir_pos, pir_size],
    ["Wago connectors", wago_pos, [wago_size[0], wago_size[1], 2 * wago_size[2]]],
    ["silica gel sachets", silica_pos, silica_sachet_size]
];
esp32cam_riser = [esp32cam_pos[0], esp32cam_pos[1], box_floor - 0.01,
                  esp32cam_size[0], esp32cam_size[1], esp32cam_lift + 0.01];

// Camera window. The boss goes through the house wall: its face is flush with the facade.
window_pocket = window_pane_size[0] + 2 * window_pane_clearance;
window_pocket_height = window_pane_size[1] + 2 * window_pane_clearance;
window_recess_depth = window_pane_size[2] + 0.2;
window_boss_depth = house_gap + house_wall;
window_boss_width = window_pocket + 2 * window_boss_margin;
window_boss_bottom = camera_z_local - window_pocket_height / 2 - window_boss_margin;
window_boss_top = camera_z_local + window_pocket_height / 2 + window_boss_margin;
camera_y = esp32cam_pos[1];      // the lens face touches the window side of the box
pir_hole_d = pir_dome_d + pir_hole_clearance;

// USB-C access, on the right (+X) wall, centred on the charger port.
usb_hole_y = tp4056_pos[1] + tp4056_size[1] / 2;
usb_hole_z = tp4056_pos[2] + tp4056_usb_height;

// Cable hole in the box floor, in the gap between the ESP32-CAM and the battery.
cable_hole_y = (esp32cam_pos[1] + esp32cam_size[1] + battery_holder_pos[1]) / 2;

// Lid.
lid_size = [box_footprint_x, box_outer[1]];
gasket_centreline = [box_inner[0] + box_wall, box_inner[1] + box_wall];
lid_top_local = box_outer[2] + lid_thickness + lid_boss_height;   // highest point, box-local

// ------------------------------------------------------------- roof geometry
// Roof underside height above a plan y: two planes that meet at the ridge.
function roof_under_z(y) = roof_ridge_z - abs(y - ridge_y) * tan(roof_tilt);
panel_pocket = [solar_panel_size[0] + 2 * panel_clearance,
                solar_panel_size[1] + 2 * panel_clearance];
roof_back_length = panel_ridge_margin + panel_pocket[1] + panel_eave_margin;   // along the slope
roof_top_apex_z = roof_ridge_z + roof_thickness / cos(roof_tilt);              // top of the mitre
ridge_fin_top_z = roof_top_apex_z + ridge_fin_height;
ridge_fin_length_x = house_width + 2 * roof_side_overhang - 2 * ridge_fin_inset;

// --------------------------------------------------------------- house geometry
house_front_y = -box_outer[1] / 2 - house_gap - house_wall;     // outer face of the front wall
roof_back_eave_y = ridge_y + roof_back_length * cos(roof_tilt);
house_back_y = roof_back_eave_y - roof_back_overhang;           // outer face of the back wall
house_depth = house_back_y - house_front_y;
house_inner_x = house_width / 2 - house_wall;                   // inner face of the gable walls
house_inner_front_y = house_front_y + house_wall;
house_inner_back_y = house_back_y - house_wall;
roof_front_eave_y = house_front_y - roof_front_overhang;
roof_front_length = (ridge_y - roof_front_eave_y) / cos(roof_tilt);   // along the slope
roof_width = house_width + 2 * roof_side_overhang;
house_bottom_z = base_height;                                   // the house stands on the base
house_height = roof_ridge_z - house_bottom_z;                   // print height of the shell
house_screw_boss_centres = [for (sx = [-1, 1])
    [sx * (house_inner_x - house_screw_boss_d / 2 + 1), house_inner_back_y - house_screw_boss_d / 2 + 1]];
roof_screw_points = [for (sx = [-1, 1], y = [roof_front_screw_y, roof_back_screw_y]) [sx * roof_screw_x, y]];

// ----------------------------------------------------------- assembly heights
box_z = base_height + box_pad_height;
lid_z = box_z + box_outer[2];
camera_z = box_z + camera_z_local;
box_top_z = box_z + lid_top_local;

// ------------------------------------------------------------------ base plan
base_min = [-house_width / 2 - base_ledge, house_front_y - base_ledge];
base_max = [ house_width / 2 + base_ledge, house_back_y + base_ledge];
base_size = base_max - base_min;
base_centre = (base_min + base_max) / 2;
box_pad_size = [box_footprint_x, box_outer[1]];

// ------------------------------------------------------------------ seed tray
perch_y = camera_y - camera_to_perch;
perch_z = camera_z;
perch_bottom_z = perch_z - perch_d / 2;
tray_front_y = perch_y + perch_d / 2 + perch_gap;
tray_back_y = base_min[1] + tray_wrap;
tray_length = tray_back_y - tray_front_y;
tray_centre = [0, (tray_front_y + tray_back_y) / 2];
tray_notch_min = base_min - [1, 1] * tray_notch_clearance;      // the base sits in this notch
tray_notch_max = [base_max[0] + tray_notch_clearance, tray_back_y + 1];
perch_post_centre = [tray_width / 2 - tray_rim_wall - perch_post_size[0] / 2 + 0.01,
                     tray_front_y + tray_rim_wall + perch_post_size[1] / 2 - 0.01];
perch_screw_positions = [for (side = [-1, 1], dy = [-1, 1])
    [side * perch_post_centre[0], perch_post_centre[1] + dy * perch_screw_spacing / 2]];
tray_tab_positions = [for (side = [-1, 1]) [side * tray_tab_x, base_min[1] + tray_tab_size[1] / 2]];
fixing_points = [[-fixing_point_x, fixing_point_y], [fixing_point_x, fixing_point_y]];

// Seed area: inside the rims, outside the base notch.
seed_min = [-tray_width / 2 + tray_rim_wall, tray_front_y + tray_rim_wall];
seed_max = [ tray_width / 2 - tray_rim_wall, tray_back_y - tray_rim_wall];

// Drain holes: a grid in the seed area, kept away from the rims, the base, the fixing points
// and the perch posts.
function centred_steps(low, high, step) =
    let (count = floor((high - low) / step))
    [for (i = [0 : count]) low + (high - low - count * step) / 2 + i * step];
function near_fixing_point(p) =
    len([for (f = fixing_points) if (norm(p - f) < fixing_keepout) 1]) > 0;
function in_perch_post(p) =
    abs(p[0]) > perch_post_centre[0] - perch_post_size[0] / 2 - drain_hole_d
    && p[1] < perch_post_centre[1] + perch_post_size[1] / 2 + drain_hole_d;
function near_base(p) =
    p[0] > tray_notch_min[0] - drain_hole_d && p[0] < tray_notch_max[0] + drain_hole_d
    && p[1] > tray_notch_min[1] - drain_hole_d;
drain_area_min = seed_min + [1, 1] * drain_hole_d;
drain_area_max = seed_max - [1, 1] * drain_hole_d;
drain_columns_x = centred_steps(drain_area_min[0], drain_area_max[0], drain_hole_spacing);
drain_hole_positions = [
    for (x = drain_columns_x,
         y = centred_steps(drain_area_min[1], drain_area_max[1], drain_hole_spacing))
        let (p = [x, y]) if (!near_fixing_point(p) && !in_perch_post(p) && !near_base(p)) p
];

// --------------------------------------------------------------------- perch
perch_length = tray_width - 4;
perch_arm_length = perch_post_centre[1] + perch_post_size[1] / 2 - perch_y;

// ------------------------------------------------------------------ USB plug
usb_plug_stem_length = box_wall;
usb_plug_cone_length = (usb_plug_flange_d - usb_plug_knob_d) / 2;   // 45 degree flare
usb_plug_knob_length = house_width / 2 + usb_plug_knob_protrusion
                       - (box_outer[0] / 2 + usb_plug_flange_thickness + usb_plug_cone_length);
usb_plug_length = usb_plug_knob_length + usb_plug_cone_length + usb_plug_flange_thickness
                  + usb_plug_stem_length;

// --------------------------------------------------------------- print sizes
// The back roof half prints flat on its underside. Its bounding box in print orientation
// comes from the slab and the ridge board, turned by the roof tilt.
function to_back_print(p) =   // plan [y, z] to print [v, w] of the back roof half
    [(p[0] - ridge_y) * cos(roof_tilt) - (p[1] - roof_ridge_z) * sin(roof_tilt),
     (p[0] - ridge_y) * sin(roof_tilt) + (p[1] - roof_ridge_z) * cos(roof_tilt)];
roof_back_print_points = concat(
    [[-roof_thickness * tan(roof_tilt), roof_thickness], [roof_back_length, 0], [roof_back_length, roof_thickness]],
    [for (dy = [-1, 1]) to_back_print([ridge_y + dy * ridge_fin_thickness / 2, ridge_fin_top_z])]);
roof_back_print_size = [
    roof_width,
    max([for (p = roof_back_print_points) p[0]]) - min([for (p = roof_back_print_points) p[0]]),
    max([for (p = roof_back_print_points) p[1]])];

function to_front_print(p) = to_back_print([2 * ridge_y - p[0], p[1]]);   // the front half is mirrored
roof_front_print_points = concat(
    [[-roof_thickness * tan(roof_tilt), roof_thickness], [roof_front_length, 0], [roof_front_length, roof_thickness]],
    [for (dy = [-1, 1]) to_front_print([chimney_y + dy * (chimney_size[1] / 2 + chimney_cap[0]), chimney_top_z])]);
roof_front_print_size = [
    roof_width,
    max([for (p = roof_front_print_points) p[0]]) - min([for (p = roof_front_print_points) p[0]]),
    max([for (p = roof_front_print_points) p[1]])];

// Print footprints [X, Y, Z], in print orientation.
part_sizes = [
    ["electronics box", [box_footprint_x, box_outer[1] + window_boss_depth, box_outer[2]]],
    ["box lid", [lid_size[0], lid_size[1], lid_thickness + lid_boss_height]],
    ["base", [base_size[0], base_size[1], base_height + box_pad_height]],
    ["house", [house_width + 2 * skirt_depth, house_depth + window_sill_depth + skirt_depth, house_height]],
    ["roof back", roof_back_print_size],
    ["roof front", roof_front_print_size],
    ["seed tray", [tray_width, tray_length, perch_bottom_z]],
    ["perch", [perch_length, perch_arm_length + perch_d / 2, perch_d]],
    ["USB plug", [usb_plug_flange_d, usb_plug_flange_d, usb_plug_length]]
];

// Drain through the base, just behind the box pad where the cable groove ends.
house_drain = [cable_hole_x, box_pad_size[1] / 2 + house_drain_d / 2 + 2];
