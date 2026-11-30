// chirp-shot bird feeder: every dimension of the model lives here.
//
// A Falu-red cottage on a stone plinth. A sealed electronics box stands inside the house.
// The camera looks out of the round front window at a perch, 190 mm away. A seed tray
// sits between the house and the perch. The long back slope of the roof carries the solar
// panel and faces south.
//
// Units: millimetres, grams, seconds. Angles: degrees.
//
// Coordinate convention (shared by every part, assembly.scad and the Blender scene):
//   - Z is up. z = 0 is the ground: the underside of the base and of the seed tray.
//   - The camera looks along -Y. Front = -Y (towards the perch). Back = +Y (solar panel, south).
//   - Y = 0 is the inner face of the front wall of the electronics box. X = 0 is the camera axis.
//   - +X is on your right when you stand in front of the feeder, facing the camera.
//
// Each part file has two modules:
//   - <part>()          the part in print orientation, on the bed at z = 0.
//   - <part>_in_place() the part in its assembled position.
//
// Override any value from the command line, for example:
//   openscad -D 'camera_to_perch=200' -o perch.stl src/perch.scad

// ============================================================================
// 1. BOUGHT PARTS. Measure yours with a caliper, then change these values.
//    Sources and ranges: 3d-model/README.md, section "Component sizes".
// ============================================================================

// ESP32-CAM (AI-Thinker). It stands upright behind the window, antenna up, microSD end down.
esp32cam_pcb = [27.0, 40.5, 1.6];   // [width, length, thickness]. Drawings give 40.0 long, datasheets 40.5.
esp32cam_lens_from_bottom = 10.9;   // lens centre, from the microSD end of the board
esp32cam_lens_top = 10.5;           // front of the lens above the front face of the board (7 to 12 on the market)
esp32cam_camera_body = 8.6;         // camera module, square
esp32cam_back_room = 12;            // behind the board: 8.5 mm header pins, then the soldered wires
esp32cam_header_edge = 0.8;         // on the back, the header spacers start this far from the long edges
esp32cam_front_edge_free = 1.4;     // on the front, the header solder joints start this far from the long edges
camera_fov_diagonal = 66;           // OV2640 standard lens. Sold as "66 degrees": taken as the diagonal (worst case for framing).
camera_aspect = [4, 3];             // UXGA 1600 x 1200. Every 4:3 frame size uses the full sensor.

// AM312 motion sensor (PIR, passive infrared)
am312_pcb = [10, 8, 1.2];
am312_dome_d = 10;
am312_dome_height = 9;              // dome tip above the front of the board
am312_pins_length = 11;

// 18650 battery in a holder with wires. Market range: 74.5-77.9 x 20.7-21.5 x 17.7-21.5 mm.
battery_holder_size = [77, 21, 19];
battery_wire_room = 6;              // free at each end of the holder for the wires

// TP4056 USB-C charge module with protection. 26, 28 and 29 mm long boards exist.
tp4056_pcb = [28, 17.3, 1.6];
tp4056_height = 4.9;                // tallest part above the board: the USB-C receptacle
tp4056_usb_size = [8.94, 3.26];     // USB-C receptacle, width x height (USB-C specification)
tp4056_usb_overhang = 0.5;          // the receptacle sticks out past the end of the board
tp4056_back_room = 3.5;             // solder joints and wires behind the board

// MT3608 boost converter. 30 to 37 mm long boards exist.
mt3608_pcb = [37, 17, 1.6];
mt3608_height = 7;                  // the trimmer is the tallest part

// 6 V 2 W solar panel (Amazon B09HPWGGYN: 115 x 115 x 2.8 mm, 58 g)
solar_panel_size = [115, 115, 2.8];

// Small parts
wago_size = [18.6, 13.1, 8.3];      // WAGO 221-412: length, width, height
silica_sachet_size = [20, 38, 4];   // 1 g silica gel sachet
gland_hole_d = 12.7;                // PG7 cable gland (M12 class), for a 3 to 6.5 mm cable
gland_nut = [17.5, 5];              // [across corners, height], inside the box
gland_outside = [19.5, 16];         // [diameter, length] under the box floor
solar_cable_d = 4;
usb_c_plug_body = [12.85, 7];       // biggest cable plug body the USB-C specification allows

// Seals, all standard metric NBR O-rings from one assortment, and a 2 mm cord for the lid.
o_ring_window = [26, 2];            // [inner diameter, cross-section]. Larger than the light cone: no vignetting.
o_ring_pir = [9, 2];
o_ring_usb = [17, 2];
gasket_cord_d = 2;                  // silicone or EPDM foam cord

// Screws: M3 x 12 thread-forming screws (or 3 x 12 plastic screws), pan head.
screw_d = 3;
screw_length = 12;
screw_pilot_d = 2.4;                // 0.8 x d, the thread-forming screw rule
screw_clearance_d = 3.4;
screw_head_d = 6;
screw_head_height = 2.4;

// Birds. Blue tit 12 cm, great tit and robin 14 cm, chaffinch 14.5 cm.
bird_length_range = [120, 150];

// ============================================================================
// 2. PRINTER, MATERIAL AND FITS
// ============================================================================
print_size = [200, 200, 200];       // every part must fit in this box
min_wall = 2.4;                     // six 0.4 mm lines: the thinnest outdoor wall
max_overhang = 45;                  // steepest overhang without support, from vertical
layer_height = 0.2;

// Clearances, per side. Print scripts/../stl/test_coupon.stl first to check them on your printer.
fit_press = 0.1;
fit_snug = 0.2;
fit_slide = 0.3;
fit_loose = 0.5;

// PETG snap-fits (Bayer rules, cut for printed parts)
petg_strain_once = 0.025;           // a clip that snaps once
petg_strain_repeated = 0.015;       // a clip you open again and again
seal_squeeze_range = [0.15, 0.30];  // O-ring and cord compression

// ============================================================================
// 3. CAMERA, PERCH AND FRAMING
// ============================================================================
camera_to_perch = 200;              // lens to perch axis, in plan. The focus range is 150 to 200.
perch_d = 12;                       // perch bar diameter: 10 to 12 mm suits tits and finches
perch_top_z = 22;                   // top of the perch bar, above the ground
bird_aim_above_perch = 28;          // the camera axis points at the middle of a perched bird (its head is the closest part)
camera_tilts = [-10, -5, 0, 5, 10]; // the camera support clicks at these angles (+ = up)
camera_tilt = 0;                    // the angle used by the assembly and the renders
lens_gap = 5;                       // lens front to the inner face of the box front wall

// ============================================================================
// 4. ELECTRONICS BOX
// ============================================================================
box_wall = 2.4;
box_floor = 2.4;
box_corner_r = 3;
camera_z_in_box = 20;               // lens centre above the box floor: room for the tilting support
box_cam_swing = 2;                  // extra room behind the camera wires, for the tilt
box_head_room = 3.5;                // above the highest point of the tilted camera support

// Camera support: two pins clip into two posts; the support clicks every 5 degrees.
cradle_rail = 2.4;                  // rail width beside the board
cradle_front_lip = 1.0;             // the board rests on this lip along each long edge
cradle_back_lip = 0.5;              // keeps the board in its slot, clears the header spacers
cradle_lip_t = 1.0;
cradle_bottom_bar = 2.4;
cradle_detent = 0.3;                // bump near the top of each slot: the board clicks in
cradle_arm = [1.6, 19];             // [thickness, length] of the two flexible arms that carry the pins
pin_d = 5;
pin_length = 2;
pin_lead_in = 1.5;                  // depth of the vertical grooves that guide the pins down to their holes
detent_bump = 0.6;                  // bump on each arm, clicks into a dimple on the post at every tilt step
detent_radius = 5.5;                // from the pin axis
post_width = 5;                     // camera support posts, along X

// Window: a disc cut from a plastic bottle, an O-ring and a bayonet ring.
window_disc_d = 33;
window_disc_t = 0.4;                // bottle PET is 0.25 to 0.4 mm
window_boss_d = 38;
window_boss_proud = 3;              // the boss stands out of the house front by this much
window_ring_wall = 2.4;
window_ring_flange = 2.4;
bayonet_lugs = 3;
bayonet_lug = [6, 1.6, 1.4];        // [arc length, height along the axis, radial depth]
bayonet_twist = 35;
window_ring_grip = 8;               // knurls on the ring, for the fingers

// PIR window: the dome goes through the wall, an O-ring seals it, a cup presses the O-ring.
pir_x = 35;
pir_boss_t = 2;                     // the front wall is thicker inside, around the PIR hole: room for the O-ring
pir_cup_wall = 1.6;
pir_wedge = 0.6;                    // the cup guides lean by this much over their height: the cup presses the O-ring

// USB-C access, on the right (+X) wall. A bayonet plug presses an O-ring on the face of the boss.
usb_bore_d = 15;                    // a USB-C cable plug body of up to 12.85 x 7 mm goes through
usb_boss_length = 6;                // length of the bore, through the wall and its boss
usb_boss_d = 25;
usb_plug_d = 24;                    // goes through the round window of the house gable
usb_plug_flange = 2.4;
usb_plug_proud = 2.5;               // the plug stands out of the house gable

// Lid
lid_plate = 2.4;
gasket_groove = [2.6, 1.5];         // [width, depth] for the 2 mm cord: 25 % squeeze, 75 % fill
box_flange = 6.5;                   // gasket land and screw bosses, around the top of the box
lid_screw_boss_d = 6.4;
lid_screw_boss_length = 10;
keeper_w = 3;                       // lid fingers that hold the battery, the modules and the PIR cup down
keeper_clear = 0.4;

// Module rack (card guides on the back wall, above the battery)
guide_rib = 1.6;
guide_lip = 1.0;                    // overlap on the board edge
module_bottom_z = 22;               // bottom edge of the modules, above the box floor
battery_pocket_wall = 1.6;
battery_pocket_height = 6;

// Gasket: the cord runs this far from the inner face of the walls, in the middle of the land.
gasket_inset = 1.8;

// ============================================================================
// 5. HOUSE, BASE AND ROOF
// ============================================================================
house_wall = 2.4;
house_gap = 0.6;                    // between the box and the house
house_slide = 8;                    // the house goes on this far in front of its place, then slides back
house_cable_room = 9.5;             // behind the box: the solar cable goes down here. More than the slide: the house goes on 8 mm forward.
trim_depth = 1.2;                   // battens and corner boards stand proud of the walls
batten_width = 2;
batten_spacing = 12;
corner_board_width = 6;
porthole_frame = 3.5;
pir_porthole_cone = 50;             // half angle of the PIR view through the house wall

base_ledge = 5;                     // the plinth sticks out this far around the house
plinth_height = 8;
base_chamfer = 1.5;
box_seat_wall = 2.4;
box_seat_height = 4;
dovetail = 2.4;                     // height of the 45 degree dovetail tenons on the base
dovetail_neck = 3;                  // width of a tenon at its foot
dovetail_segment = 7.4;             // length of each tenon; the house slide must clear it
dovetail_segments = 3;              // per side
house_rail_width = 6;               // rails inside the side walls, at the bottom: they take the tenons
house_rail_height = 6;
fixing_ear = [16, 16, 4];           // two ears behind the base: screw or zip ties
fixing_hole_d = 5;
zip_slot = [8, 3];
base_drain_d = 3;

roof_tilt = 40;                     // south slope with the solar panel, from horizontal. Best all year 36, best in winter 60.
roof_front_tilt = 45;               // short front slope, printed with the house: 45 degrees needs no support
roof_thickness = 3.2;
roof_overhang = 22;                 // at least 20 mm past every wall
roof_edge_chamfer = 1;
drip_groove = [2, 1.5];             // under every eave: rain drops off instead of running under the roof
drip_groove_from_edge = 4;
panel_clear = 0.6;                  // per side, around the solar panel
panel_lip = 3;                      // the panel slides under two lips at the ridge side
panel_channel = [3, 0.8];           // [width, depth] of the drainage channels under the panel
panel_margin = 4;                   // roof between the panel pocket and the slab edges, along the slope
roof_cable_hole_d = 6;
roof_cable_collar = 2.5;            // raised collar around the cable hole: water runs past it
ridge_y = 22;                       // plan position of the ridge: the hanging holes sit above the centre of gravity with 30 g of seeds (scripts/mass_properties.py)
ridge_cap = 10;                     // the back slope goes on past the ridge by this much and covers the top of the front slope
hang_hole_d = 5;                    // two holes in the ridge cap for a hanging cord, around the centre of gravity
hang_hole_x = 45;
roof_gusset = [12, 10, 12];         // [along Y, depth from the wall, height] of the blocks that take the roof screws
roof_screw_from_ridge = 5;          // the roof screws go in from above, this far from the ridge (along the slope), outside the panel
roof_screw_x = 58;
// On the front slope the screws stay clear of the ridge cap of the back slope, which covers the top of the front slope.
roof_front_screw_from_ridge = (ridge_cap * cos(roof_tilt) + screw_head_d) / cos(roof_front_tilt);
panel_rim = 2.4;
panel_lock = [4, 2.4];              // [width, thickness] of the bar that holds the lower edge of the panel
panel_lock_posts = [-45, 0, 45];    // the bar slides through these posts
panel_cable_x = 40;                 // the panel cable goes into the house here, near the ridge
roof_screw_boss_d = 8;

// ============================================================================
// 6. SEED TROUGH AND PERCH
// ============================================================================
// The seeds sit right behind the perch, where the lens is sharp (150 to 220 mm): a bird that
// eats is in focus too. Two beams carry the trough from the base.
trough_depth = 60;                  // along Y, outside
tray_floor = 2.4;
tray_wall = 2.4;
tray_rim_z = 12;                    // top of the rim
tray_corner_r = 6;
tray_beam = [2.4, 12];              // [width, height] of the two beams between the base and the trough
tray_fillet = 3;                    // 45 degree chamfer inside, floor to wall: nothing sticks in the corner
drain_hole_d = 2;                   // water goes out, millet (about 2 mm) stays in
drain_spacing = 12;
tray_tab = [20, 10];                // two tabs slide into the base front
tray_arm = [2.4, 24];               // [thickness, length] of the two side arms that clip on the base
tray_arm_hook = 1.2;
perch_gap = 4;                      // between the perch and the trough
perch_arm = [5, 8];                 // [width, height] of the perch arms
perch_hook = 1.0;
perch_tongue = [16, 1.6];           // [length, thickness] of the flexible tongue at the end of each perch arm
panel_lock_tongue = [18, 1.6];      // [length, thickness] of the flexible tongue at the tip of the panel lock
perch_end_r = 4;

// Test coupon
coupon_size = [60, 40];

// ============================================================================
// Derived values. Do not edit below: change the parameters above.
// ============================================================================

// ------------------------------------------------------------------- optics
camera_diag_tan = tan(camera_fov_diagonal / 2);
camera_aspect_diag = norm(camera_aspect);
camera_hfov = 2 * atan(camera_diag_tan * camera_aspect[0] / camera_aspect_diag);
camera_vfov = 2 * atan(camera_diag_tan * camera_aspect[1] / camera_aspect_diag);
camera_z = perch_top_z + bird_aim_above_perch;
camera_y = lens_gap;                // the lens front, and the tilt axis
frame_at_perch = [2 * camera_to_perch * tan(camera_hfov / 2), 2 * camera_to_perch * tan(camera_vfov / 2)];
perch_y = camera_y - camera_to_perch;
perch_z = perch_top_z - perch_d / 2;
// Window plane radius per mm of distance, for the full field at every tilt (corner rays).
function corner_ray_radius(tilt) =
    let (a = tan(camera_hfov / 2), b = tan(camera_vfov / 2),
         y = b * cos(abs(tilt)) + sin(abs(tilt)), z = -b * sin(abs(tilt)) + cos(abs(tilt)))
    sqrt(a * a + y * y) / z;
camera_cone_slope = max([for (t = camera_tilts) corner_ray_radius(t)]);
lens_aperture_r = 1.5;

// ------------------------------------------------------------- box, local frame
// Box frame: x and y as global, z = 0 on the top of the box floor.
box_floor_z = camera_z - camera_z_in_box;   // global z of the inner floor
cam_z = camera_z_in_box;                    // lens centre, box frame

// ESP32-CAM at tilt 0: the board stands in the XZ plane, camera to the front.
esp_front_y = camera_y + esp32cam_lens_top;            // front face of the board
esp_back_y = esp_front_y + esp32cam_pcb[2];
esp_bottom_z = cam_z - esp32cam_lens_from_bottom;
esp_top_z = esp_bottom_z + esp32cam_pcb[1];


// Camera support, in its own frame: u along X, v up the board (0 = bottom end), w towards the lens (0 = back face).
cradle_slot_w = esp32cam_pcb[2] + fit_slide;
cradle_u_in = esp32cam_pcb[0] / 2 + fit_snug;               // slot bottom
cradle_u_out = cradle_u_in + cradle_rail;
cradle_w_back = -cradle_lip_t;
cradle_w_front = cradle_slot_w + cradle_lip_t;
cradle_w_pivot = esp32cam_pcb[2] + esp32cam_lens_top;     // the lens front
cradle_v_pivot = esp32cam_lens_from_bottom;
cradle_arm_gap = 0.6;               // between the rail and the arm: the arm flexes inwards
cradle_arm_u = cradle_u_out + cradle_arm_gap + cradle_arm[0];   // outer face of the arm
cradle_arm_top = cradle_w_pivot + pin_d / 2 + 0.6;
cradle_v_bottom = -fit_snug - cradle_bottom_bar;
cradle_v_top = esp32cam_pcb[1] + 0.5;
post_u_in = cradle_arm_u + fit_slide;
post_u_out = post_u_in + post_width;
// Highest and lowest points of the support and the board, over every tilt. Two envelopes,
// relative to the pivot as [v, w]: the support with its tooth, and the header pins with their wires.
cradle_envelopes = [
    [[cradle_v_bottom, cradle_v_top], [cradle_w_back, cradle_arm_top]],
    [[3.3, 23.7], [-esp32cam_back_room, 0]]
];
function rot_vw(p, t) = [p[0] * cos(t) - p[1] * sin(t), p[0] * sin(t) + p[1] * cos(t)];
// Tilt t (looking up) turns the top of the board backwards. Returns [y, z] in the box frame.
function cradle_to_box(v, w, t) =
    let (r = rot_vw([v - cradle_v_pivot, cradle_w_pivot - w], t))   // [up, back]
    [camera_y + r[1], cam_z + r[0]];
cradle_points_box = [for (t = camera_tilts, e = cradle_envelopes, v = e[0], w = e[1]) cradle_to_box(v, w, t)];
cradle_max_z = max([for (p = cradle_points_box) p[1]]);
cradle_min_z = min([for (p = cradle_points_box) p[1]]);
cradle_max_y = max([for (p = cradle_points_box) p[0]]);

box_inner_z = cradle_max_z + box_head_room;

// Battery pocket behind the camera zone, modules above the battery on the back wall.
cam_zone_back_y = cradle_max_y + box_cam_swing;
battery_pocket_front_y = cam_zone_back_y;
battery_y = battery_pocket_front_y + battery_pocket_wall + fit_loose;   // front face of the holder
battery_back_y = battery_y + battery_holder_size[1];
// The USB boss must fit on the right wall: this sets the room behind the module boards.
module_back_room = max(tp4056_back_room, usb_boss_d / 2 - box_wall - tp4056_pcb[2] - tp4056_usb_size[1] / 2 + 0.5);
guide_depth = guide_rib + fit_slide + max(tp4056_pcb[2], mt3608_pcb[2]) + module_back_room + 0.5;
box_inner_y = battery_back_y + fit_loose + guide_depth;
box_inner_x = max(battery_holder_size[0] + 2 * battery_wire_room + 2 * fit_loose,
                  tp4056_pcb[0] + mt3608_pcb[0] + 4 * guide_rib + 20);
box_inner = [box_inner_x, box_inner_y, box_inner_z];
box_outer = [box_inner_x + 2 * box_wall, box_inner_y + 2 * box_wall, box_floor + box_inner_z];
box_x = box_inner_x / 2;          // inner face of the side walls
box_back_y = box_inner_y;         // inner face of the back wall
box_out_x = box_x + box_wall;
box_out_front_y = -box_wall;
box_out_back_y = box_inner_y + box_wall;

// Modules: boards in the XZ plane, components to the front. TP4056 at +X (USB-C through the
// right wall), MT3608 at -X.
module_pcb_back_y = box_back_y - module_back_room;
module_pcb_front_face_y = module_pcb_back_y - tp4056_pcb[2];
tp4056_x = [box_x - tp4056_pcb[0], box_x];
mt3608_x = [-box_x, -box_x + mt3608_pcb[0]];
usb_y = module_pcb_front_face_y - tp4056_usb_size[1] / 2;
usb_z = module_bottom_z + tp4056_pcb[1] / 2;

// Battery
battery_z = 0;
battery_x = [-battery_holder_size[0] / 2, battery_holder_size[0] / 2];

// PIR: dome through the front wall, at the camera height.
pir_z = cam_z;
pir_counterbore = [o_ring_pir[0] + 2 * o_ring_pir[1] + 0.6, o_ring_pir[1] * (1 - 0.25)];
pir_cup_size = [max(am312_pcb[0], pir_counterbore[0]) + 2 * pir_cup_wall,
                max(am312_pcb[1], pir_counterbore[0]) + 2 * pir_cup_wall];

// Gland, Wago connectors and silica gel
// Gland: between the camera posts and the PIR on X, in front of the battery pocket, inside the base pocket.
gland_xy = [29, battery_pocket_front_y - fit_loose - gland_outside[0] / 2 - 0.5];
// Two Wago connectors lie side by side in the front left corner, wire ends towards +X.
wago_holder = [wago_size[0] + fit_snug, 2 * wago_size[1] + 3 * fit_snug, 6];   // inside, [X, Y, wall height]
wago_pos = [-box_x, 3, 0];
// The silica gel sachet slides into two rails under the lid, above the battery.
silica_x = [-22, 22];

// Lid, flange and screws
box_flange_t = 3;
lid_screw_xy = [for (sx = [-1, 1], y = [box_out_front_y + 5, box_out_back_y - 5])
    [sx * (box_out_x + box_flange - 3.2), y]];
// Gasket path: a rounded rectangle, gasket_inset outside the inner faces of the walls.
gasket_path = [box_inner_x + 2 * gasket_inset, box_inner_y + 2 * gasket_inset];
gasket_path_centre = [0, box_inner_y / 2];
gasket_length = 2 * (gasket_path[0] + gasket_path[1]) - (8 - 2 * PI) * 3;
box_top_z = box_inner_z;              // top of the box rim, box frame
lid_top_local = box_top_z + lid_plate + gasket_groove[1];
screw_bite = screw_length - (lid_plate + gasket_groove[1]);

// Window boss and ring
window_ring_d = window_boss_d + 2 * window_ring_wall + 2 * fit_slide + 2 * bayonet_lug[2];
o_ring_window_groove = [o_ring_window[0], o_ring_window[0] + 2 * o_ring_window[1] + 0.6, o_ring_window[1] * 0.75];

// USB plug: face groove for the O-ring, bayonet lugs in a groove inside the bore.
usb_o_ring_groove = [o_ring_usb[0] + 0.2, o_ring_usb[0] + 2 * o_ring_usb[1] + 0.6, o_ring_usb[1] * 0.75];
usb_plug_stem_d = usb_bore_d - 2 * fit_slide;
usb_boss_face_x = box_x + usb_boss_length;       // the plug presses the O-ring on this face
usb_bore_groove = [box_x + 1, bayonet_lug[1] + 2 * fit_slide];   // [start x, width] of the lug groove in the bore

// ------------------------------------------------------------- global placement
box_z = box_floor_z;                  // global z of the box frame origin
box_bottom_z = box_floor_z - box_floor;

// House
// Room beside the box for the rails: they pass the box flange when the house goes on.
house_in_x = box_out_x + box_flange + house_rail_width + 1;
house_out_x = house_in_x + house_wall;
house_in_front_y = box_out_front_y - house_gap;
house_out_front_y = house_in_front_y - house_wall;
house_in_back_y = box_out_back_y + box_flange + house_cable_room;
house_out_back_y = house_in_back_y + house_wall;
house_depth = house_out_back_y - house_out_front_y;
house_width = 2 * house_out_x;
lid_top_z = box_z + lid_top_local;
screw_head_top_z = lid_top_z + screw_head_height;

// Tenon i of the base, with the house in its final place: [y start, y end]. The house rails
// have a groove over each tenon and an opening house_slide in front of it.
function tenon_segment(i) =
    let (first = house_out_front_y + house_slide + 10,
         last = house_out_back_y - dovetail_segment - 10,
         y = first + i * (last - first) / (dovetail_segments - 1))
    [y, y + dovetail_segment];
function tenon_x() = house_in_x - house_rail_width / 2;

// Base
base_min = [-house_out_x - base_ledge, house_out_front_y - base_ledge];
base_max = [house_out_x + base_ledge, house_out_back_y + base_ledge];
base_size = base_max - base_min;
base_top_z = plinth_height;           // the house stands here
box_seat_z = box_bottom_z;            // the pad under the box ends here

// Roof. The back slope is as long as the solar panel needs; the ridge follows.
roof_clear = 2;                       // between the roof and the screw heads of the box lid
panel_pocket = [solar_panel_size[0] + 2 * panel_clear, solar_panel_size[1] + 2 * panel_clear];
panel_start = roof_screw_from_ridge + 7;   // the pocket starts here, along the slope from the ridge: the screws stay outside
panel_end = panel_start + panel_pocket[1];
roof_back_length = panel_end + panel_margin;   // along the slope
roof_back_eave_y = ridge_y + roof_back_length * cos(roof_tilt);
ridge_z = screw_head_top_z + roof_clear + (box_out_back_y + box_flange - ridge_y) * tan(roof_tilt);
function roof_under_z(y) = ridge_z - (y > ridge_y ? (y - ridge_y) * tan(roof_tilt) : (ridge_y - y) * tan(roof_front_tilt));
roof_front_eave_y = house_out_front_y - roof_overhang;
roof_front_length = (ridge_y - roof_front_eave_y) / cos(roof_front_tilt);
roof_width = house_width + 2 * roof_overhang;
panel_pocket_depth = solar_panel_size[2] + 0.2;

// Seed trough: its two beams run along the sides of the base and clip on them.
tray_back_y = base_min[1];
tray_front_y = perch_y + perch_d / 2 + perch_gap;
trough_back_y = tray_front_y + trough_depth;
tray_length = tray_back_y - tray_front_y;
tray_width = base_size[0];
tray_out_x = base_max[0] + fit_slide + tray_beam[0];
tray_tab_x = 30;
perch_post = [12, 2.4];                // [length along Y, wall around the tunnel]

// Perch: a bird at the end of the bar, facing the camera (30 mm half-width), stays in the
// middle 90 % of the frame. The arms clip into two posts on the front corners of the tray.
bird_half_width = 30;
perch_inner_length = min(0.9 * frame_at_perch[0] - 2 * bird_half_width, tray_width - 2 * perch_arm[0] - 2 * tray_wall);
perch_arm_x = perch_inner_length / 2 + perch_arm[0] / 2;
perch_length = perch_inner_length + 2 * perch_arm[0];
