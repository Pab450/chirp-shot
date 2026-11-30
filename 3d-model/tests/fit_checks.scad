// Fit checks: every rule of the design as an assert, with the measured value in the message.
// scripts/test.sh runs this file, then breaks one parameter at a time to prove each assert can fail.
// The geometric checks (collisions, print sizes, centre of gravity) live in scripts/.
include <../src/params.scad>
use <../src/helpers.scad>

function f(x) = round(x * 100) / 100;

// The panel slope first: the camera and roof checks depend on it.
assert(roof_tilt >= 30 && roof_tilt <= 60, str("roof tilt ", roof_tilt, " is outside 30 to 60 degrees: the panel loses winter sun"));

// ---------------------------------------------------------------- walls
walls = [["box wall", box_wall], ["box floor", box_floor], ["house wall", house_wall], ["tray wall", tray_wall],
         ["tray floor", tray_floor], ["lid plate", lid_plate], ["roof", roof_thickness], ["window ring wall", window_ring_wall],
         ["perch post wall", perch_post[1]], ["panel rim", panel_rim]];
for (w = walls) assert(w[1] >= min_wall, str(w[0], " is ", w[1], " mm, under the ", min_wall, " mm minimum wall"));

// ------------------------------------------------------- camera and framing
assert(camera_to_perch >= 150 && camera_to_perch <= 200,
       str("camera to perch is ", camera_to_perch, " mm: the lens focuses from 150 to 200 mm"));
// A 15 cm bird across the frame fits in its middle 90 %.
assert(0.9 * frame_at_perch[0] >= bird_length_range[1],
       str("frame width at the perch is ", f(frame_at_perch[0]), " mm: a ", bird_length_range[1], " mm bird does not fit"));
// Perched bird, from its tail tip to the top of its head, around the perch top.
// Measured on the Blender bird (15 cm): tail tip 10 mm under the perch top, crown 86 mm over it, plus margin.
bird_envelope = [-25, 90];
half_height = frame_at_perch[1] / 2;
assert(bird_envelope[1] - bird_aim_above_perch <= 0.95 * half_height && bird_aim_above_perch - bird_envelope[0] <= 0.95 * half_height,
       str("a perched bird (", bird_envelope[0], " to ", bird_envelope[1], " mm around the perch top) leaves the frame: half height ", f(half_height), " mm, aim ", bird_aim_above_perch, " mm"));
// A bird facing the camera at the end of the perch stays in the middle 90 %.
assert(perch_inner_length / 2 + bird_half_width <= 0.45 * frame_at_perch[0] + 0.01,
       str("a bird at the end of the perch leaves the frame: ", f(perch_inner_length / 2 + bird_half_width), " mm from the axis"));
// The roof stays out of the picture, even if "66 degrees" is the horizontal field (taller frame).
vfov_worst = 2 * atan(tan(camera_fov_diagonal / 2) * camera_aspect[1] / camera_aspect[0]);
eave_angle = atan((roof_under_z(roof_front_eave_y) - camera_z) / (camera_y - roof_front_eave_y));
assert(eave_angle > vfov_worst / 2 + max(camera_tilts) + 5,
       str("the front eave is ", f(eave_angle), " degrees above the lens: it shows in the picture (top of the frame at ", f(vfov_worst / 2 + max(camera_tilts)), ")"));
assert(perch_d >= 10 && perch_d <= 13, str("perch diameter ", perch_d, " mm: tits and finches need 10 to 13 mm"));
assert(perch_top_z - tray_rim_z >= 10, str("the perch is only ", perch_top_z - tray_rim_z, " mm above the tray rim"));

// ------------------------------------------------------------- window
cone_at_boss = lens_aperture_r + (camera_y - (house_out_front_y - window_boss_proud)) * camera_cone_slope;
assert(o_ring_window[0] / 2 > cone_at_boss,
       str("the window O-ring (inner radius ", o_ring_window[0] / 2, " mm) is inside the field of view (", f(cone_at_boss), " mm): dark corners"));
assert(window_disc_d >= o_ring_window_groove[1] + 2,
       str("the window disc (", window_disc_d, " mm) does not cover the O-ring groove (", o_ring_window_groove[1], " mm)"));
assert(window_disc_d / 2 <= window_boss_d / 2 - bayonet_lug[2] - fit_slide,
       str("the window disc (", window_disc_d, " mm) is wider than the face of the boss"));

// --------------------------------------------------------------- seals
function squeeze(section, depth) = (section - depth) / section;
seals = [["lid cord", gasket_cord_d, gasket_groove[1]],
         ["window O-ring", o_ring_window[1], o_ring_window_groove[2]],
         ["PIR O-ring", o_ring_pir[1], pir_counterbore[1]],
         ["USB O-ring", o_ring_usb[1], usb_o_ring_groove[2]]];
for (s = seals) assert(squeeze(s[1], s[2]) >= seal_squeeze_range[0] && squeeze(s[1], s[2]) <= seal_squeeze_range[1],
    str(s[0], " squeeze is ", f(100 * squeeze(s[1], s[2])), " %, outside ", 100 * seal_squeeze_range[0], " to ", 100 * seal_squeeze_range[1], " %"));
assert(PI * gasket_cord_d * gasket_cord_d / 4 <= 0.85 * gasket_groove[0] * gasket_groove[1],
       str("the lid cord fills ", f(100 * PI * gasket_cord_d * gasket_cord_d / 4 / (gasket_groove[0] * gasket_groove[1])), " % of its groove: over 85 %, it has nowhere to go"));
assert(o_ring_pir[0] < am312_dome_d, str("the PIR O-ring (", o_ring_pir[0], " mm) must grip the dome (", am312_dome_d, " mm)"));

// --------------------------------------------------------------- clips
// [name, interference (mm), beam length (mm), beam thickness (mm), allowed strain]
function strain(y, l, t) = y * t / (0.67 * l * l);
clips = [
    ["camera support click", detent_bump - fit_slide, cradle_arm[1] - 2, cradle_arm[0], petg_strain_repeated],
    ["camera support pins", pin_length - pin_lead_in - fit_slide + 0.3, cradle_arm[1] - detent_radius, cradle_arm[0], petg_strain_repeated],
    ["perch tongue", perch_hook + fit_slide, perch_tongue[0], perch_tongue[1], petg_strain_repeated],
    ["panel lock tongue", 1.0 + fit_slide, panel_lock_tongue[0], panel_lock_tongue[1], petg_strain_repeated],
    ["tray arm", tray_arm_hook + fit_slide, tray_arm[1], tray_arm[0], petg_strain_repeated],
    ["camera board click", cradle_detent + fit_snug, esp32cam_pcb[1], cradle_rail, petg_strain_repeated]
];
for (c = clips) assert(strain(c[1], c[2], c[3]) <= c[4],
    str(c[0], " bends to ", f(100 * strain(c[1], c[2], c[3])), " % strain, over the ", 100 * c[4], " % PETG allows"));
for (c = clips) assert(c[1] > 0.1, str(c[0], " has no interference (", f(c[1]), " mm): it does not hold"));

// -------------------------------------------------------------- screws
assert(screw_bite >= 2 * screw_d, str("lid screws bite ", f(screw_bite), " mm into the box, under 2 x d"));
assert(screw_length - roof_thickness >= 2 * screw_d, str("roof screws bite ", screw_length - roof_thickness, " mm into the house, under 2 x d"));
assert(roof_gusset[2] >= screw_length - roof_thickness + 1, str("the roof screw blocks (", roof_gusset[2], " mm) are shorter than the screws"));
assert(panel_start - panel_rim > roof_screw_from_ridge + screw_head_d / 2, "the roof screw heads touch the panel rim");
assert(lid_screw_boss_d >= 2 * screw_d, str("lid screw bosses are ", lid_screw_boss_d, " mm: a thread-forming screw needs 2 x d"));

// --------------------------------------------------------------- roof
overhangs = [["front", house_out_front_y - roof_front_eave_y], ["back", roof_back_eave_y - house_out_back_y], ["sides", roof_overhang]];
for (o = overhangs) assert(o[1] >= 20, str("roof overhang is ", f(o[1]), " mm at the ", o[0], ": the rain reaches the walls"));
assert(roof_under_z(box_out_back_y + box_flange) >= screw_head_top_z + 1,
       str("the roof touches the lid screws at the back: ", f(roof_under_z(box_out_back_y + box_flange)), " mm"));
assert(roof_under_z(box_out_front_y) >= screw_head_top_z + 1, "the front slope touches the lid screws");

// --------------------------------------------------------- tray, house
assert(drain_hole_d <= 2, str("drain holes of ", drain_hole_d, " mm let millet through"));
assert(house_slide >= dovetail_segment + 2 * fit_slide, str("the house slide (", house_slide, " mm) is shorter than a tenon"));
assert(house_cable_room > house_slide, str("the cable room behind the box (", house_cable_room, " mm) is shorter than the house slide: the house cannot go on"));

echo(str("BED_LIMIT=", print_size[0], " ", print_size[1], " ", print_size[2]));
echo("FIT_CHECKS_PASSED");
