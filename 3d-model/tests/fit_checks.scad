// Fit checks: real-world constraints on the parameters in src/params.scad.
// Run it with scripts/test.sh. Every failed assert prints "ERROR: Assertion ... failed".
// The last line echoes FIT_CHECKS_PASSED only when every assert above it passed.
include <../src/params.scad>

epsilon = 1e-6;

// ---------------------------------------------------------------- helpers
function box_min(item) = item[1];
function box_max(item) = item[1] + item[2];
// Components rest on the floor: clearance applies to the sides and the top only.
function inside_with_clearance(item, low, high, clearance) =
    let (floor_contact = [clearance, clearance, 0])
    min([for (axis = [0 : 2]) box_min(item)[axis] - (low[axis] + floor_contact[axis])]) >= -epsilon
    && min([for (axis = [0 : 2]) (high[axis] - clearance) - box_max(item)[axis]]) >= -epsilon;
function overlap_1d(a_low, a_high, b_low, b_high) = a_low < b_high && b_low < a_high;
function overlaps(a, b) =
    overlap_1d(box_min(a)[0], box_max(a)[0], box_min(b)[0], box_max(b)[0])
    && overlap_1d(box_min(a)[1], box_max(a)[1], box_min(b)[1], box_max(b)[1])
    && overlap_1d(box_min(a)[2], box_max(a)[2], box_min(b)[2], box_max(b)[2]);
function footprints_overlap(a, b) =
    overlap_1d(box_min(a)[0], box_max(a)[0], box_min(b)[0], box_max(b)[0])
    && overlap_1d(box_min(a)[1], box_max(a)[1], box_min(b)[1], box_max(b)[1]);
// Distance from a 2D point to a component footprint (0 when the point is inside).
function distance_to_footprint(point, item) =
    norm([max(box_min(item)[0] - point[0], 0, point[0] - box_max(item)[0]),
          max(box_min(item)[1] - point[1], 0, point[1] - box_max(item)[1])]);
function within(value, low, high) = value >= low - epsilon && value <= high + epsilon;

battery = components[0];
tp4056 = components[2];

// ------------------------------------------------------------ wall thickness
assert(box_wall >= min_wall, str("box wall ", box_wall, " mm is under ", min_wall, " mm"));
assert(box_floor >= min_wall, str("box floor ", box_floor, " mm is under ", min_wall, " mm"));
assert(lid_thickness - gasket_groove_depth >= min_wall, "lid is thinner than min_wall above the gasket groove");
assert(lid_thickness + lid_boss_height - lid_pilot_depth >= 2, "lid screw holes break through the top of the bosses");
assert(roof_thickness - panel_pocket_depth >= min_wall, "roof is thinner than min_wall under the solar panel");
assert(tray_floor >= min_wall, "seed tray floor is thinner than min_wall");
assert(tray_rim_wall >= min_wall, "seed tray rims are thinner than min_wall");
assert(box_wall + window_boss_depth - window_recess_depth >= min_wall, "front wall is too thin behind the pane recess");

// --------------------------------------------- components fit inside the box
for (component = components)
    assert(inside_with_clearance(component, box_inner_min, box_inner_max, fit_clearance),
           str(component[0], " does not fit inside the box with ", fit_clearance, " mm clearance"));
for (i = [0 : len(components) - 1], j = [0 : len(components) - 1])
    if (i < j)
        assert(!overlaps(components[i], components[j]),
               str(components[i][0], " overlaps ", components[j][0]));

// -------------------------------------------- battery at the bottom (low centre of gravity)
assert(abs(box_min(battery)[2] - box_floor) < epsilon, "battery holder does not lie on the box floor");
for (component = components) {
    assert(box_min(component)[2] >= box_min(battery)[2] - epsilon, str(component[0], " sits lower than the battery"));
    if (component[0] != battery[0] && footprints_overlap(component, battery))
        assert(box_min(component)[2] >= box_max(battery)[2] - epsilon, str(component[0], " is under the battery"));
}

// ------------------------------------------------------------- camera window
camera_wall_depth = box_wall + window_boss_depth - window_recess_depth + fit_clearance;
camera_needed_opening = camera_lens_d + 2 * camera_wall_depth * tan(camera_fov / 2);
assert(window_opening >= camera_needed_opening,
       str("window opening ", window_opening, " mm crops the camera view, needs ", camera_needed_opening, " mm"));
assert(window_opening + 2 <= min(window_pane_size[0], window_pane_size[1]), "pane is too small to rest on the window lip");
assert(window_pocket >= window_pane_size[0] && window_pocket_height >= window_pane_size[1], "pane does not fit its recess");
assert(camera_z_local - window_pocket_height / 2 >= 0, "pane recess goes below the box");
assert(window_boss_top + window_visor_depth <= box_outer[2], "rain visor sticks out above the box");
assert(abs(camera_x - (box_min(components[1])[0] + esp32cam_size[0] / 2 + esp32cam_lens_x_offset)) < epsilon,
       "camera window is not in front of the ESP32-CAM lens");

// -------------------------------------------------- PIR dome, on the perch side
pir_hole_radius = (pir_dome_d + pir_hole_clearance) / 2;
assert(abs(pir_x - camera_x) - pir_hole_radius >= window_boss_width / 2 + 1, "PIR hole cuts into the camera boss");
assert(abs(pir_x) + pir_hole_radius <= box_inner[0] / 2, "PIR hole is outside the front wall");
assert(pir_z_local - pir_hole_radius >= box_floor && pir_z_local + pir_hole_radius <= box_outer[2] - 1,
       "PIR hole is outside the front wall height");
assert(abs(box_min(components[4])[1] - (box_inner_min[1] + fit_clearance)) < epsilon, "PIR is not against the front wall");

// ------------------------------------------------------------- USB-C access
post_y_low = box_post_centre_y - box_post_size / 2;
assert(abs(box_max(tp4056)[0] - (box_inner_max[0] - fit_clearance)) < epsilon, "TP4056 USB port is not against the right wall");
assert(within(usb_hole_y, box_min(tp4056)[1], box_max(tp4056)[1])
       && within(usb_hole_z, box_min(tp4056)[2], box_max(tp4056)[2]), "USB hole is not in front of the TP4056 port");
assert(usb_hole_y + usb_plug_flange_size[0] / 2 < post_y_low && usb_hole_y - usb_plug_flange_size[0] / 2 > -post_y_low,
       "USB plug flange hits a box post");
assert(usb_hole_z + usb_plug_flange_size[1] / 2 <= box_outer[2] && usb_hole_z - usb_hole_size[1] / 2 >= box_floor,
       "USB hole is outside the wall");

// ------------------------------------------------------- cable exit at the bottom
cable_hole = [cable_hole_x, cable_hole_y];
assert(abs(cable_hole_x) + deck_cable_hole_d / 2 <= box_inner[0] / 2
       && abs(cable_hole_y) + deck_cable_hole_d / 2 <= box_inner[1] / 2, "cable hole is not under the box interior");
for (component = components)
    if (box_min(component)[2] - box_floor < 1)
        assert(distance_to_footprint(cable_hole, component) >= cable_hole_d / 2 + 1,
               str("cable hole is blocked by ", component[0]));

// ----------------------------------------------------------- lid and roof rails
assert(gasket_groove_width <= box_wall - 1, "gasket groove is wider than the wall it seals");
assert(roof_rail_min_height >= lid_boss_height + 2, "roof hits the lid screw bosses");
assert(abs(roof_rail_x) + roof_rail_width / 2 < box_post_centre_x - lid_boss_d / 2, "roof rails hit the lid screw bosses");
assert(lid_screw_length - tray_floor - box_outer[2] >= 6, "lid screws bite less than 6 mm into the lid");
for (y = roof_screw_y)
    assert(rail_pilot_depth + 1 <= rail_height(y) * cos(roof_tilt),
           str("roof screw hole at y = ", y, " goes through the rail"));

// --------------------------------------------------------------------- roof
roof_overhang = [
    roof_plan_half[0] - box_footprint_x / 2,               // left and right
    roof_plan_half[1] - (-box_front_y),                     // front, past the camera visor
    roof_plan_half[1] - box_outer[1] / 2                    // back
];
assert(roof_size[0] >= 130 && roof_size[1] >= 130, "roof is smaller than 130 x 130 mm");
assert(roof_tilt > 0 && roof_tilt <= 45, "roof tilt must be between 0 and 45 degrees");
assert(panel_pocket[0] >= solar_panel_size[0] && panel_pocket[1] >= solar_panel_size[1], "solar panel does not fit its pocket");
assert(roof_size[0] - panel_pocket[0] >= 2 * min_wall && roof_size[1] - panel_pocket[1] >= 2 * min_wall,
       "roof does not cover the solar panel");
assert(panel_pocket_depth < solar_panel_size[2], "solar panel must stand proud of its pocket so rain runs off");
for (side = [0 : 2])
    assert(roof_overhang[side] >= 20, str("roof overhang ", roof_overhang[side], " mm is under 20 mm (side ", side, ")"));
for (position = roof_screw_positions)
    assert(abs(position[0]) + m3_countersink_d / 2 <= panel_pocket[0] / 2
           && abs(position[1]) + m3_countersink_d / 2 <= panel_pocket[1] / 2, "roof screw is not hidden under the panel");
assert(abs(roof_cable_hole[0]) + roof_cable_hole_d / 2 <= panel_pocket[0] / 2
       && abs(roof_cable_hole[1]) + roof_cable_hole_d / 2 <= panel_pocket[1] / 2, "roof cable hole is not under the panel");
assert(roof_cable_hole[1] * cos(roof_tilt) - roof_cable_hole_d / 2 > box_outer[1] / 2,
       "roof cable hole must be behind the box so the cable drops outside it");
assert(roof_origin[2] - roof_plan_half[1] * tan(roof_tilt) > tray_floor + 10, "roof back edge is too low");

// ----------------------------------------------------------- camera and perch
assert(within(camera_to_perch, 150, 200), str("camera to perch is ", camera_to_perch, " mm, must be 150 to 200 mm"));
assert(abs((camera_y - perch_y) - camera_to_perch) < epsilon, "perch is not placed at camera_to_perch");
assert(abs(perch_z - camera_z) < epsilon && abs(camera_x) < epsilon, "perch is not on the camera axis");
assert(perch_y + perch_depth / 2 < tray_front_y, "perch bar hits the front of the seed tray");
assert(perch_height >= perch_depth / 2, "perch bar is too flat for its round top");
assert(tray_rim_top_z < camera_z - camera_lens_d / 2, "tray rims block the camera view of the perch");
assert(tray_rim_top_z - tray_floor >= 8, "tray rims are too low to hold seeds");

// ------------------------------------------------------------- fixing points
assert(len(fixing_points) == 2, "the feeder needs two fixing points so it does not turn in the wind");
assert(norm(fixing_points[0] - fixing_points[1]) >= 60, "fixing points are too close to stop the feeder turning");
for (point = fixing_points)
    assert(within(point[0], tray_seed_min[0] + tray_rim_wall + zip_slot_size[0], tray_seed_max[0] - tray_rim_wall - zip_slot_size[0])
           && within(point[1], tray_seed_min[1] + tray_rim_wall + zip_slot_offset + zip_slot_size[1],
                     tray_seed_max[1] - tray_rim_wall - zip_slot_offset - zip_slot_size[1]),
           str("fixing point ", point, " is not inside the seed area"));
assert(len(drain_hole_positions) >= 10, "seed tray has too few drain holes");
for (point = drain_hole_positions)
    assert(within(point[0], drain_area_min[0], drain_area_max[0]) && within(point[1], drain_area_min[1], drain_area_max[1]),
           str("drain hole ", point, " is outside the seed area"));

// ------------------------------------------------------------ fits the print bed
for (part = part_sizes) {
    assert(part[1][0] <= bed_size[0] - 2 * bed_margin && part[1][1] <= bed_size[1] - 2 * bed_margin,
           str(part[0], " (", part[1][0], " x ", part[1][1], " mm) does not fit the print bed"));
    assert(part[1][2] <= printer_max_height, str(part[0], " is too tall for the printer"));
}

// Read by scripts/test.sh to check the exported STL files against the same limits.
echo(str("BED_LIMIT=", bed_size[0] - 2 * bed_margin, " ", bed_size[1] - 2 * bed_margin, " ", printer_max_height));
echo("FIT_CHECKS_PASSED");
